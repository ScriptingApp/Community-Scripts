import asyncio
import base64
import ctypes as ffi
import json
import plistlib
import struct

from .session import Tunnel
from .openssl import (INTEGER, POINTER, SET_MAX_VERSION, SET_MIN_VERSION, SSL_ERROR_SSL, TLS_1_2,
                      WANT_READ, WANT_WRITE, NativeStream, OpenSSL, bind, process_library, wait_socket)


LOCKDOWN_PORT = 62078


async def close_writer(writer):
    if writer is None:
        return
    writer.close()
    try:
        await asyncio.wait_for(writer.wait_closed(), 1)
    except (OSError, TimeoutError):
        pass


async def read_plist(reader, timeout=5):
    async with asyncio.timeout(timeout):
        length = int.from_bytes(await reader.readexactly(4), "big")
        if not 0 < length <= 1024 * 1024:
            raise ValueError("RSD_CLASSIC_PLIST_SIZE")
        return plistlib.loads(await reader.readexactly(length))


async def write_plist(writer, message):
    body = plistlib.dumps(message)
    writer.write(struct.pack("!I", len(body)) + body)
    await asyncio.wait_for(writer.drain(), 5)


class ClassicTLS(OpenSSL):
    def __init__(self, record):
        library = process_library()
        super().__init__(library)
        self.bio_create = bind(library, "BIO_new_mem_buf", POINTER, POINTER, INTEGER)
        self.bio_free = bind(library, "BIO_free", INTEGER, POINTER)
        self.load_certificate = bind(library, "PEM_read_bio_X509", POINTER, POINTER, POINTER, POINTER, POINTER)
        self.load_key = bind(library, "PEM_read_bio_PrivateKey", POINTER, POINTER, POINTER, POINTER, POINTER)
        self.free_certificate = bind(library, "X509_free", None, POINTER)
        self.free_key = bind(library, "EVP_PKEY_free", None, POINTER)
        self.use_certificate = bind(library, "SSL_CTX_use_certificate", INTEGER, POINTER, POINTER)
        self.use_key = bind(library, "SSL_CTX_use_PrivateKey", INTEGER, POINTER, POINTER)
        self.check_key = bind(library, "SSL_CTX_check_private_key", INTEGER, POINTER)
        self.set_verify = bind(library, "SSL_CTX_set_verify", None, POINTER, INTEGER, POINTER)
        self.get_store = bind(library, "SSL_CTX_get_cert_store", POINTER, POINTER)
        self.trust_certificate = bind(library, "X509_STORE_add_cert", INTEGER, POINTER, POINTER)
        self.store_flags = bind(library, "X509_STORE_set_flags", INTEGER, POINTER, ffi.c_ulong)
        peer_symbol = ("SSL_get1_peer_certificate" if hasattr(library, "SSL_get1_peer_certificate")
                       else "SSL_get_peer_certificate")
        self.peer_certificate = bind(library, peer_symbol, POINTER, POINTER)
        self.compare_certificate = bind(library, "X509_cmp", INTEGER, POINTER, POINTER)
        self.verify_result = bind(library, "SSL_get_verify_result", ffi.c_long, POINTER)
        self.context = self.expected = None
        try:
            self.configure(record)
        except BaseException:
            self.close()
            raise

    def parse_pem(self, encoded, parse):
        bio = self.bio_create(encoded, len(encoded))
        if not bio:
            raise ValueError("RSD_CLASSIC_PEM_BUFFER")
        try:
            value = parse(bio, None, None, None)
            if not value:
                raise ValueError("RSD_CLASSIC_PEM_INVALID")
            return value
        finally:
            self.bio_free(bio)

    def configure(self, record):
        self.expected = self.parse_pem(record["DeviceCertificate"], self.load_certificate)
        self.context = self.create_context(self.client())
        if not self.context:
            raise RuntimeError("RSD_CTYPES_CONTEXT")
        if not (self.control(self.context, SET_MIN_VERSION, TLS_1_2, None)
                and self.control(self.context, SET_MAX_VERSION, TLS_1_2, None)):
            raise RuntimeError("RSD_CTYPES_TLS_OPTIONS")
        store = self.get_store(self.context)
        if not store or self.trust_certificate(store, self.expected) != 1 or self.store_flags(store, 0x80000) != 1:
            raise ValueError("RSD_CLASSIC_TRUST_STORE")
        self.set_verify(self.context, 1, None)
        certificate = self.parse_pem(record["HostCertificate"], self.load_certificate)
        private_key = None
        try:
            private_key = self.parse_pem(record["HostPrivateKey"], self.load_key)
            if (self.use_certificate(self.context, certificate) != 1 or self.use_key(self.context, private_key) != 1
                    or self.check_key(self.context) != 1):
                raise ValueError("RSD_CLASSIC_HOST_IDENTITY")
        finally:
            self.free_certificate(certificate)
            self.free_key(private_key)

    def verify_peer(self, connection):
        peer = self.peer_certificate(connection)
        try:
            if not peer or self.verify_result(connection) != 0 or self.compare_certificate(peer, self.expected) != 0:
                raise ValueError("RSD_PAIRING_REJECTED")
        finally:
            self.free_certificate(peer)

    async def start(self, transport):
        loop = asyncio.get_running_loop()
        connection = self.create(self.context)
        owned = False
        try:
            if not connection or self.set_socket(connection, transport.fileno()) != 1:
                raise RuntimeError("RSD_CTYPES_BIND_FD")
            async with asyncio.timeout(6):
                while True:
                    self.clear_error()
                    result = self.connect(connection)
                    if result == 1:
                        break
                    error = self.error(connection, result)
                    self.check_handshake_error(connection, error)
                    await wait_socket(loop, transport.fileno(), error)
            self.verify_peer(connection)
            cipher = self.cipher_name(self.current_cipher(connection)).decode("ascii")
            stream = NativeStream(loop, transport, self, connection, None, cipher)
            stream.start()
            owned = True
            return stream.reader, stream
        finally:
            if not owned and connection:
                self.free(connection)
            if not owned:
                transport.close()

    def check_handshake_error(self, connection, error):
        if error in (WANT_READ, WANT_WRITE):
            return
        if self.verify_result(connection) != 0:
            raise ValueError("RSD_PAIRING_REJECTED")
        if error == SSL_ERROR_SSL:
            raise ValueError("RSD_CTYPES_CLASSIC_TLS_REJECTED")
        raise ConnectionError(f"RSD_CTYPES_HANDSHAKE_{error}")

    def close(self):
        if self.context:
            self.free_context(self.context)
            self.context = None
        if self.expected:
            self.free_certificate(self.expected)
            self.expected = None


async def read_socket(connection, length):
    result = bytearray()
    loop = asyncio.get_running_loop()
    while len(result) < length:
        chunk = await loop.sock_recv(connection, length - len(result))
        if not chunk:
            raise EOFError("RSD_CLASSIC_SESSION_EOF")
        result.extend(chunk)
    return bytes(result)


async def start_session(connection, record):
    request = {"Label": "IPA-Tool", "Request": "StartSession",
               "HostID": record.host_id, "SystemBUID": record.system_buid}
    body = plistlib.dumps(request)
    async with asyncio.timeout(5):
        await asyncio.get_running_loop().sock_sendall(connection, struct.pack("!I", len(body)) + body)
        length = int.from_bytes(await read_socket(connection, 4), "big")
        if not 0 < length <= 65536:
            raise ValueError("RSD_CLASSIC_PLIST_SIZE")
        reply = plistlib.loads(await read_socket(connection, length))
    if not isinstance(reply, dict) or reply.get("Error") or not reply.get("SessionID") or not reply.get("EnableSessionSSL"):
        raise ValueError("RSD_PAIRING_REJECTED")


class ClassicSession:
    def __init__(self, encoded, path, route):
        if not isinstance(encoded, str) or len(encoded) > ((64 * 1024 + 2) // 3) * 4:
            raise ValueError("RSD_CLASSIC_RECORD_SIZE")
        data = base64.b64decode(encoded, validate=True)
        if len(data) > 64 * 1024:
            raise ValueError("RSD_CLASSIC_RECORD_SIZE")
        record = json.loads(data) if data.lstrip().startswith(b"{") else plistlib.loads(data)
        for name in ("HostID", "SystemBUID"):
            if not isinstance(record.get(name), str) or not 0 < len(record[name]) <= 128:
                raise ValueError("RSD_PAIRING_FILE_INVALID")
        for name in ("DeviceCertificate", "HostCertificate", "HostPrivateKey"):
            value = record.get(name)
            record[name] = base64.b64decode(value, validate=True) if isinstance(value, str) else value
            if not isinstance(record[name], bytes) or not record[name]:
                raise ValueError("RSD_PAIRING_FILE_INVALID")
        self.path = path
        self.route = route
        self.host_id = record["HostID"]
        self.system_buid = record["SystemBUID"]
        self.tls = ClassicTLS(record)
        self.request_lock = asyncio.Lock()
        self.reader = self.writer = self.heartbeat_writer = self.heartbeat_task = self.raw = None

    @classmethod
    async def open(cls, encoded, path, route, select_path=None):
        session = cls(encoded, path, route)
        try:
            session.path, index, session.raw = await route.connect_classic(path, LOCKDOWN_PORT)
            if index is not None and select_path is not None:
                select_path(index)
            raw, session.raw = session.raw, None
            await session.open_lockdown(raw)
            heartbeat_reader, session.heartbeat_writer = await session.open_service("com.apple.mobile.heartbeat")
            session.heartbeat_task = asyncio.create_task(session.keep_alive(heartbeat_reader))
            return session
        except BaseException:
            await session.close()
            raise

    async def open_lockdown(self, raw):
        try:
            await start_session(raw, self)
        except BaseException:
            raw.close()
            raise
        self.reader, self.writer = await self.tls.start(raw)

    async def exchange(self, message):
        try:
            await write_plist(self.writer, {"Label": "IPA-Tool", **message})
            return await read_plist(self.reader)
        except (asyncio.CancelledError, OSError, EOFError, ValueError):
            self.writer.close()
            raise

    async def exchange_service(self, message):
        if self.heartbeat_task is None:
            return await self.exchange(message)
        pending = asyncio.create_task(self.exchange(message))
        try:
            return await asyncio.shield(pending)
        except asyncio.CancelledError:
            await asyncio.gather(pending, return_exceptions=True)
            raise

    async def request(self, message):
        async with self.request_lock:
            if self.writer.is_closing():
                await self.open_lockdown(await self.route.connect_socket(self.path, LOCKDOWN_PORT))
            reply = await self.exchange_service(message)
        if not isinstance(reply, dict):
            raise ValueError("RSD_CLASSIC_SERVICE_REJECTED")
        error = reply.get("Error")
        if error in ("InvalidService", "ServiceUnavailable"):
            raise ConnectionError("RSD_CLASSIC_SERVICE_UNAVAILABLE")
        if error:
            raise ValueError("RSD_CLASSIC_SERVICE_REJECTED")
        return reply

    async def open_service(self, name, *, require_tls=False):
        reply = await self.request({"Request": "StartService", "Service": name})
        port = reply.get("Port")
        if type(port) is not int or not 0 < port <= 65535:
            raise ValueError("RSD_CLASSIC_SERVICE_PORT")
        use_tls = reply.get("EnableServiceSSL") is True
        if require_tls and not use_tls:
            raise ConnectionError("RSD_CLASSIC_SERVICE_TLS_REQUIRED")
        connection = await self.route.connect_socket(self.path, port)
        if use_tls:
            return await self.tls.start(connection)
        try:
            return await asyncio.open_connection(sock=connection)
        except BaseException:
            connection.close()
            raise

    async def reply_heartbeat(self, reader, timeout):
        reply = await read_plist(reader, timeout)
        if not isinstance(reply, dict) or reply.get("Command") != "Marco":
            raise ValueError("RSD_CLASSIC_HEARTBEAT")
        await write_plist(self.heartbeat_writer, {"Command": "Polo"})

    async def keep_alive(self, reader):
        await self.reply_heartbeat(reader, 5)
        while True:
            await self.reply_heartbeat(reader, 35)

    async def close(self):
        if self.heartbeat_task is not None:
            self.heartbeat_task.cancel()
            await asyncio.gather(self.heartbeat_task, return_exceptions=True)
        await asyncio.gather(close_writer(self.heartbeat_writer), close_writer(self.writer))
        if self.raw is not None:
            self.raw.close()
            self.raw = None
        self.tls.close()


class ClassicServiceStream:
    def __init__(self, reader, writer):
        self.reader = reader
        self.writer = writer

    @classmethod
    async def open(cls, session, name):
        reader, writer = await session.open_service(name, require_tls=True)
        return cls(reader, writer)

    async def read(self):
        return await self.reader.read(64 * 1024)

    async def write(self, data):
        payload = data.cast("B") if isinstance(data, memoryview) and not data.readonly and data.c_contiguous else bytes(data)
        self.writer.write(payload)
        try:
            await self.writer.drain()
        except asyncio.CancelledError:
            self.writer.close()
            raise

    def close(self):
        self.writer.close()


class ClassicTunnel(Tunnel):
    @classmethod
    async def connect(cls, encoded, path, route, select_path=None):
        session = await ClassicSession.open(encoded, path, route, select_path)
        try:
            reader, writer = await session.open_service("com.apple.internal.devicecompute.CoreDeviceProxy")
            tunnel = await cls.from_connection(reader, writer, send_mtu_limit=route.SEND_MTU_LIMIT)
            tunnel.session = session
            session.heartbeat_task.add_done_callback(tunnel.heartbeat_finished)
            return tunnel
        except BaseException:
            await session.close()
            raise

    def heartbeat_finished(self, task):
        if task.cancelled():
            return
        error = task.exception()
        if error is not None:
            self.writer.close()

    def tls_info(self):
        return self.session.writer.tls_info()

    async def open_local_service(self, name):
        return await ClassicServiceStream.open(self.session, name)

    async def close(self):
        try:
            await super().close()
        finally:
            await self.session.close()
