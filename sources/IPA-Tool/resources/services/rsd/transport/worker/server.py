import asyncio
from collections import deque
from functools import partial
from contextlib import suppress
import hashlib
import hmac
from ipaddress import ip_address
import json
import secrets
import struct
import time

from ..tunnel.classic import ClassicTunnel
from ..paths import direct, wireless


HEADER = struct.Struct("!BI")
MAX_DATA = 256 * 1024
MAX_BATCH_FRAMES = 8
CONTROL_LIMIT = 128 * 1024
ENDPOINT_SECONDS = 20
READY, DATA, ACK, END, ERROR, CONTINUATION, BUFFERED_DATA, TRACKED_DATA, DELIVERED = range(9)
CLIENT_PROOF = b"IPA-Tool/RSD/1/client"
SERVER_PROOF = b"IPA-Tool/RSD/1/server"


async def read_json(reader):
    length = int.from_bytes(await reader.readexactly(4), "big")
    if not 0 < length <= CONTROL_LIMIT:
        raise ValueError("BRIDGE_CONTROL_SIZE")
    return json.loads(await reader.readexactly(length))


async def write_json(writer, message):
    data = json.dumps(message, separators=(",", ":")).encode()
    writer.write(struct.pack("!I", len(data)) + data)
    await writer.drain()


async def frame(writer, kind, data=b""):
    header = HEADER.pack(kind, len(data))
    if data:
        writer.writelines((header, data))
    else:
        writer.write(header)
    await writer.drain()


async def read_write_batch(reader):
    chunks = []
    for _ in range(MAX_BATCH_FRAMES):
        kind, length = HEADER.unpack(await reader.readexactly(HEADER.size))
        if kind not in (DATA, CONTINUATION, BUFFERED_DATA, TRACKED_DATA) or not 0 < length <= MAX_DATA:
            raise ValueError("BRIDGE_DATA_SIZE")
        data = await reader.readexactly(length)
        if kind != CONTINUATION and not chunks:
            return kind, data
        chunks.append(data)
        if kind != CONTINUATION:
            return kind, b"".join(chunks)
    raise ValueError("BRIDGE_BATCH_SIZE")


def error_code(error):
    code = str(error)
    if len(code) <= 80 and code.isascii() and code.replace("_", "").isalnum() and code.isupper():
        return code
    return type(error).__name__


async def close(writer):
    writer.close()
    try:
        await asyncio.wait_for(writer.wait_closed(), 1)
    except (OSError, TimeoutError):
        pass


async def cancel_invocation(invocation):
    invocation.cancel()
    settled = asyncio.gather(invocation, return_exceptions=True)
    try:
        await asyncio.shield(settled)
    except asyncio.CancelledError:
        await settled
        raise


class BridgeProtocol(asyncio.StreamReaderProtocol):
    def __init__(self, handle):
        self.disconnected = asyncio.get_running_loop().create_future()
        reader = asyncio.StreamReader(limit=MAX_DATA + HEADER.size)
        super().__init__(reader, lambda reader, writer: handle(reader, writer, self.disconnected))

    def eof_received(self):
        super().eof_received()
        if not self.disconnected.done():
            self.disconnected.set_result(None)
        return True

    def connection_lost(self, error):
        if not self.disconnected.done():
            self.disconnected.set_result(None)
        super().connection_lost(error)


class OperationChannel:
    def __init__(self, reader, writer):
        self.reader = reader
        self.writer = writer

    async def command(self):
        try:
            kind, data = await read_write_batch(self.reader)
        except asyncio.IncompleteReadError:
            return None
        if kind != DATA:
            raise ValueError("RSD_TRANSPORT_INVALID_OPERATION_COMMAND")
        self.writer.write(HEADER.pack(ACK, 0))
        return data

    async def event(self, **fields):
        data = json.dumps(fields, separators=(",", ":")).encode()
        await frame(self.writer, DATA, struct.pack("!I", len(data)) + data)


class Worker:
    def __init__(self, tunnel, operations, routes):
        self.tunnel = tunnel
        self.operations = operations
        self.backends = {route["service"]: route["backend"] for route in routes.values()}
        if len(self.backends) != len(routes) or any(backend not in ("classic", "rsd") for backend in self.backends.values()):
            raise ValueError("RSD_TRANSPORT_INVALID_ROUTE")
        self.services = {}
        self.endpoints = {}
        self.clients = set()
        self.alternate = None
        self.alternate_services = {}

    async def listen(self):
        return await asyncio.get_running_loop().create_server(
            lambda: BridgeProtocol(self.handle), "127.0.0.1", 0, backlog=16,
        )

    def register(self, services, alternate=False):
        current = self.alternate_services if alternate else self.services
        if (current or (alternate and self.alternate is None)
                or type(services) is not dict or not services or len(services) > 64):
            raise ValueError("RSD_TRANSPORT_SERVICE_TABLE")
        for name, port in services.items():
            if self.backends.get(name) != "rsd" or type(port) is not int or not 0 < port <= 65535:
                raise ValueError("RSD_TRANSPORT_SERVICE_TABLE")
        current.update(services)

    def require_service(self, service, *, rsd_only=False):
        backend = self.backends.get(service) if isinstance(service, str) else None
        if backend == "rsd" and service in self.services:
            return backend
        if backend != "classic" or rsd_only:
            raise ValueError("RSD_SERVICE_UNAVAILABLE")
        if not callable(getattr(self.tunnel, "open_local_service", None)):
            raise ValueError("RSD_TRANSPORT_INVALID_OPERATION")
        return backend

    async def open_service(self, service, *, rsd_only=False):
        if self.require_service(service, rsd_only=rsd_only) == "classic":
            return await self.tunnel.open_local_service(service)
        return await self.tunnel.open(self.services[service])

    def attach_route(self, request):
        if self.alternate is not None:
            raise ValueError("RSD_TRANSPORT_ROUTE_BUSY")
        if "classic" in request:
            raise ValueError("RSD_TRANSPORT_INVALID_ROUTE")
        host, port, psk = (request.get(field) for field in ("host", "port", "psk"))
        if (not isinstance(host, str) or not 0 < len(host) <= 45 or "%" in host or
                type(port) is not int or not 0 < port <= 65535 or not isinstance(psk, str) or len(psk) != 64):
            raise ValueError("RSD_TRANSPORT_INVALID_ROUTE")
        address = str(ip_address(host))
        key = bytes.fromhex(psk)
        if len(key) != 32:
            raise ValueError("RSD_TRANSPORT_INVALID_ROUTE")
        self.alternate = asyncio.create_task(wireless.connect_remote_tunnel(address, port, key))

    async def detach_route(self):
        self.alternate_services.clear()
        route = self.alternate
        if route is None:
            return
        route.cancel()
        tunnel, = await asyncio.gather(route, return_exceptions=True)
        if not isinstance(tunnel, BaseException):
            await tunnel.close()
        self.alternate = None

    async def open_alternate(self, port=None):
        route = self.alternate
        if route is None:
            raise ConnectionError("RSD_TRANSPORT_ROUTE_UNAVAILABLE")
        try:
            tunnel = await asyncio.shield(route)
        except (OSError, TimeoutError, RuntimeError, ValueError, KeyError, ImportError) as error:
            raise ConnectionError("RSD_TRANSPORT_ROUTE_UNAVAILABLE") from error
        return await tunnel.open(tunnel.rsd if port is None else port)

    def validate_endpoint(self, request):
        operation = request.get("operation")
        alternate_discovery = request.get("alternate") is True
        if operation == "discovery" and (self.alternate is not None if alternate_discovery else not self.services):
            return
        if operation == "discovery":
            raise ValueError("RSD_TRANSPORT_SERVICE_TABLE")
        if operation not in ("service", "invoke"):
            raise ValueError("RSD_TRANSPORT_INVALID_OPERATION")
        service = request.get("service")
        if operation == "invoke" and (not isinstance(service, str) or service not in self.operations):
            raise ValueError("RSD_TRANSPORT_INVALID_OPERATION")
        self.require_service(service, rsd_only=operation == "service")
        if operation == "service":
            return
        payload = request.get("input")
        if type(payload) is not str or not 0 < len(payload) <= 2048 or set(request) - {"operation", "service", "input"}:
            raise ValueError("RSD_TRANSPORT_INVALID_OPERATION_INPUT")

    def endpoint_for(self, request):
        now = time.monotonic()
        self.endpoints = {token: value for token, value in self.endpoints.items() if value[1] > now}
        if len(self.endpoints) >= 16:
            raise ValueError("RSD_TRANSPORT_OPERATION_LIMIT")
        self.validate_endpoint(request)
        token = secrets.token_bytes(32)
        self.endpoints[hashlib.sha256(token).digest()] = (request, now + ENDPOINT_SECONDS, token)
        return token.hex()

    def alternate_connector(self, service):
        port = self.alternate_services.get(service)
        return None if port is None else partial(self.open_alternate, port)

    async def invoke(self, request, reader, writer, disconnected):
        service = request["service"]
        operation = self.operations[service]
        connect = partial(self.open_service, service)
        invocation = asyncio.create_task(operation(
            OperationChannel(reader, writer), connect, request["input"],
            get_alternate=partial(self.alternate_connector, service),
        ))
        try:
            done, _ = await asyncio.wait((invocation, disconnected), return_when=asyncio.FIRST_COMPLETED)
            if invocation in done:
                invocation.result()
            if not disconnected.done():
                await frame(writer, END)
        finally:
            await cancel_invocation(invocation)

    async def open_endpoint(self, request):
        if request["operation"] != "discovery":
            return await self.open_service(request["service"], rsd_only=True)
        if request.get("alternate") is True:
            return await self.open_alternate()
        return await self.tunnel.open(self.tunnel.rsd)

    async def handle(self, reader, writer, disconnected):
        task = asyncio.current_task()
        if len(self.clients) >= 16:
            await close(writer)
            return
        self.clients.add(task)
        flow = None
        opening = None
        pumps = []
        reset = True
        authenticated = False
        deliveries = deque()
        delivery_slots = asyncio.Semaphore(MAX_BATCH_FRAMES)
        delivery_pending = asyncio.Event()

        def publish_deliveries():
            while deliveries and flow.delivery_confirmed(deliveries[0]):
                writer.write(HEADER.pack(DELIVERED, 0))
                deliveries.popleft()
                delivery_slots.release()
            if not deliveries:
                delivery_pending.clear()

        try:
            handshake = await asyncio.wait_for(reader.readexactly(80), 2)
            endpoint_id, nonce, proof = handshake[:32], handshake[32:48], handshake[48:]
            endpoint = self.endpoints.get(endpoint_id)
            if endpoint is None or endpoint[1] <= time.monotonic():
                return
            request, _, token = endpoint
            if not hmac.compare_digest(proof, hmac.digest(token, CLIENT_PROOF + nonce, "sha256")):
                return
            del self.endpoints[endpoint_id]
            authenticated = True
            operation = request["operation"]
            if operation == "invoke":
                await frame(writer, READY, hmac.digest(token, SERVER_PROOF + nonce, "sha256"))
                await self.invoke(request, reader, writer, disconnected)
                return

            opening = asyncio.create_task(self.open_endpoint(request))
            pumps = [opening]
            done, _ = await asyncio.wait([opening, disconnected], return_when=asyncio.FIRST_COMPLETED)
            if opening not in done:
                return
            flow = opening.result()
            if disconnected in done:
                return
            await frame(writer, READY, hmac.digest(token, SERVER_PROOF + nonce, "sha256"))

            async def report_delivery():
                while True:
                    await delivery_pending.wait()
                    await flow.confirm_delivery(deliveries[0])
                    publish_deliveries()
                    await writer.drain()

            async def send_to_service():
                while True:
                    kind, data = await read_write_batch(reader)
                    if kind == TRACKED_DATA:
                        await delivery_slots.acquire()
                    end = await (flow.write(data) if kind == DATA else flow.buffer(data))
                    writer.write(HEADER.pack(ACK, 0))
                    if kind == TRACKED_DATA:
                        deliveries.append(end)
                        delivery_pending.set()
                    publish_deliveries()
                    await writer.drain()

            async def send_to_client():
                while data := await flow.read():
                    await frame(writer, DATA, data)
                publish_deliveries()
                await frame(writer, END)

            pumps = [asyncio.create_task(send_to_service()), asyncio.create_task(send_to_client()),
                     asyncio.create_task(report_delivery())]
            done, _ = await asyncio.wait([*pumps, disconnected], return_when=asyncio.FIRST_COMPLETED)
            for completed in done:
                completed.result()
            reset = disconnected in done
        except asyncio.IncompleteReadError:
            pass
        except (OSError, TimeoutError, ValueError):
            if authenticated:
                with suppress(OSError):
                    publish_deliveries()
                    await frame(writer, ERROR)
        finally:
            for pump in pumps:
                pump.cancel()
            await asyncio.gather(*pumps, return_exceptions=True)
            if flow is None and opening is not None and not opening.cancelled() and opening.exception() is None:
                flow = opening.result()
            if flow:
                flow.close(reset=reset)
            self.clients.discard(task)
            await close(writer)


async def tunnel_connected(connecting, writer, selection):
    try:
        connecting.result()
    except (OSError, TimeoutError, RuntimeError, ValueError, TypeError, KeyError, ImportError, EOFError) as error:
        code = error_code(error)
        if code in ("RSD_CTYPES_SOCKET", "RSD_CTYPES_TCP_TIMEOUT", "RSD_DIRECT_TCP_UNREACHABLE"):
            stage = "tcp"
        elif code.startswith("RSD_CTYPES_") and code not in (
            "RSD_CTYPES_ACCELERATE_UNAVAILABLE", "RSD_CTYPES_CHECKSUM_MISMATCH",
        ):
            stage = "tls"
        else:
            stage = "tunnel-handshake"
        cause = error.__cause__ or error
        await write_json(writer, {"error": code, "stage": stage, "errno": getattr(cause, "errno", None), **selection})
        return False
    return True


async def main(bootstrap, operations_for):
    reader, writer = await asyncio.wait_for(asyncio.open_connection("127.0.0.1", bootstrap["port"]), 3)
    tunnel = None
    worker = None
    server = None
    jobs = []
    try:
        await write_json(writer, {"token": bootstrap["token"]})
        settings = await asyncio.wait_for(read_json(reader), 3)
        selection = {}

        async def connect_tunnel():
            nonlocal tunnel
            if "classic" not in settings:
                tunnel = await wireless.connect_remote_tunnel(settings["host"], settings["port"],
                                                              bytes.fromhex(settings.pop("psk")))
                return
            path = settings.get("path")
            if type(path) is not dict or path.get("kind") != "direct":
                raise ValueError("RSD_TRANSPORT_INVALID_ROUTE")
            tunnel = await ClassicTunnel.connect(settings.pop("classic"), path, direct,
                                                 lambda index: selection.update(directCandidate=index))

        connecting = asyncio.create_task(connect_tunnel())
        owner_activity = asyncio.create_task(reader.read(1))
        jobs = [connecting, owner_activity]
        done, _ = await asyncio.wait(jobs, return_when=asyncio.FIRST_COMPLETED)
        if owner_activity in done:
            return
        owner_activity.cancel()
        await asyncio.gather(owner_activity, return_exceptions=True)
        if not await tunnel_connected(connecting, writer, selection):
            return
        routes = settings["routes"]
        worker = Worker(tunnel, operations_for(settings["options"], routes), routes)
        server = await worker.listen()

        async def control():
            while True:
                request = await read_json(reader)
                operation = request.get("operation")
                if operation == "stop":
                    return
                try:
                    if operation == "register":
                        worker.register(request.get("services"), request.get("alternate") is True)
                        await write_json(writer, {"registered": True})
                    elif operation == "attachRoute":
                        worker.attach_route(request)
                        await write_json(writer, {"attached": True})
                    elif operation == "detachRoute":
                        await worker.detach_route()
                        await write_json(writer, {"detached": True})
                    else:
                        await write_json(writer, {"token": worker.endpoint_for(request)})
                except ValueError as error:
                    await write_json(writer, {"error": error_code(error)})

        ready = {
            "port": server.sockets[0].getsockname()[1], "preferredWriteSize": tunnel.preferred_write_size,
            "tls": tunnel.tls_info(), **selection,
        }
        await write_json(writer, ready)
        jobs = [asyncio.create_task(control())]
        await asyncio.wait([tunnel.receive, *jobs], return_when=asyncio.FIRST_COMPLETED)
    finally:
        if server:
            server.close()
        clients = list(worker.clients) if worker else []
        for task in [*jobs, *clients]:
            task.cancel()
        await asyncio.gather(*jobs, *clients, return_exceptions=True)
        if server:
            await server.wait_closed()
        if worker:
            await worker.detach_route()
        if tunnel:
            await tunnel.close()
        await close(writer)


def run(bootstrap, operations_for):
    try:
        asyncio.run(main(bootstrap, operations_for))
    except (OSError, EOFError, TimeoutError, ValueError, KeyError):
        pass
