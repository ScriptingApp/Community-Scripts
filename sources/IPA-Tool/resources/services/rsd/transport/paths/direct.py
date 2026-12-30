import asyncio
import ipaddress
import socket

# Local CoreDeviceProxy stalls with its advertised 16 KiB packets.
SEND_MTU_LIMIT = 1500
INITIAL_TCP_TIMEOUT = 1


async def close_direct_attempts(attempts, winner):
    for attempt in attempts:
        attempt.cancel()
    try:
        await asyncio.gather(*attempts, return_exceptions=True)
    except asyncio.CancelledError:
        winner = None
        raise
    finally:
        for attempt in attempts:
            if attempt is not winner and attempt.done() and not attempt.cancelled() and attempt.exception() is None:
                attempt.result().close()


async def connect_direct_candidates(paths, port):
    attempts = {asyncio.create_task(connect_socket(path, port, timeout=INITIAL_TCP_TIMEOUT)): index
                for index, path in enumerate(paths)}
    pending = set(attempts)
    winner = None
    failure = None
    try:
        while pending:
            done, pending = await asyncio.wait(pending, return_when=asyncio.FIRST_COMPLETED)
            for attempt in sorted(done, key=attempts.__getitem__):
                failure = attempt.exception()
                if failure is None:
                    winner = attempt
                    return attempts[winner], winner.result()
        raise OSError("RSD_DIRECT_TCP_UNREACHABLE") from failure
    finally:
        await close_direct_attempts(attempts, winner)


async def connect_classic(path, port):
    alternates = path.get("directAlternates")
    if alternates is not None and (type(alternates) is not list or not 1 <= len(alternates) < 32):
        raise ValueError("RSD_TRANSPORT_INVALID_ROUTE")
    paths = [path] if alternates is None else [
        {"kind": "direct", "host": host, "loopbackInterface": path["loopbackInterface"]}
        for host in [path["host"], *alternates]
    ]
    index, connection = await connect_direct_candidates(paths, port)
    return paths[index], index if alternates is not None else None, connection


async def connect_socket(path, port, *, timeout=3):
    address = str(ipaddress.ip_address(path["host"]))
    loop = asyncio.get_running_loop()
    if ipaddress.ip_address(address).version != 4:
        raise ValueError("RSD_TRANSPORT_INVALID_ROUTE")
    connection = socket.socket(socket.AF_INET6, socket.SOCK_STREAM)
    try:
        connection.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
        connection.setsockopt(socket.IPPROTO_IPV6, getattr(socket, "IPV6_BOUND_IF", 125),
                              socket.if_nametoindex(path["loopbackInterface"]))
        connection.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        connection.setsockopt(socket.SOL_SOCKET, getattr(socket, "SO_NOSIGPIPE", 0x1022), 1)
        mapped = "::ffff:" + address
        connection.bind((mapped, 0))
        connection.setblocking(False)
        await asyncio.wait_for(loop.sock_connect(connection, (mapped, port)), timeout)
        return connection
    except BaseException:
        connection.close()
        raise
