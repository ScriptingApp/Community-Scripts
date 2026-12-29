import asyncio
import ctypes
import json
import os
import socket
import struct


SERVICE = "_remotepairing-pairable-host._tcp.local."
MULTICAST = ("224.0.0.251", 5353)


def encode_name(name):
    labels = [label.encode("utf-8") for label in name.rstrip(".").split(".")]
    if any(not label or len(label) > 63 for label in labels):
        raise ValueError("RSD_PAIRING_ANNOUNCEMENT_FAILED")
    encoded = b"".join(bytes([len(label)]) + label for label in labels) + b"\0"
    if len(encoded) > 255:
        raise ValueError("RSD_PAIRING_ANNOUNCEMENT_FAILED")
    return encoded


def decode_name(packet, offset):
    labels = []
    visited = set()
    end = None
    while True:
        if offset >= len(packet) or offset in visited:
            raise ValueError("RSD_PAIRING_REPLY")
        visited.add(offset)
        length = packet[offset]
        offset += 1
        if length & 0xC0 == 0xC0 and offset >= len(packet):
            raise ValueError("RSD_PAIRING_REPLY")
        if length & 0xC0 == 0xC0:
            end = end if end is not None else offset + 1
            offset = ((length & 0x3F) << 8) | packet[offset]
            continue
        if length & 0xC0 or offset + length > len(packet):
            raise ValueError("RSD_PAIRING_REPLY")
        if not length:
            return ".".join(labels) + ".", end if end is not None else offset
        labels.append(packet[offset:offset + length].decode("utf-8"))
        offset += length
        if len(labels) > 127:
            raise ValueError("RSD_PAIRING_REPLY")


def questions(packet):
    if len(packet) < 12:
        return []
    _, flags, count, _, _, _ = struct.unpack_from("!6H", packet)
    if flags & 0x8000 or count > 64:
        return []
    entries = []
    offset = 12
    for _ in range(count):
        name, offset = decode_name(packet, offset)
        kind, group = struct.unpack_from("!HH", packet, offset)
        entries.append((name, kind, group))
        offset += 4
    return entries


def announcement(identifier, hostname, port, txt, ttl=120):
    instance = f"{identifier}.{SERVICE}"
    fields = []
    for key, value in txt.items():
        field = f"{key}={value}".encode("utf-8")
        if not key or "=" in key or len(field) > 255:
            raise ValueError("RSD_PAIRING_ANNOUNCEMENT_FAILED")
        fields.append(bytes([len(field)]) + field)
    records = [
        (SERVICE, 12, 1, encode_name(instance)),
        (instance, 33, 0x8001, struct.pack("!HHH", 0, 0, port) + encode_name(hostname)),
        (instance, 16, 0x8001, b"".join(fields) or b"\0"),
    ]
    return struct.pack("!6H", 0, 0x8400, 0, len(records), 0, 0) + b"".join(
        encode_name(name) + struct.pack("!HHIH", kind, group, ttl, len(data)) + data
        for name, kind, group, data in records
    )


def local_hostname():
    objc = ctypes.CDLL("/usr/lib/libobjc.A.dylib")
    objc.objc_getClass.argtypes = [ctypes.c_char_p]
    objc.objc_getClass.restype = ctypes.c_void_p
    objc.sel_registerName.argtypes = [ctypes.c_char_p]
    objc.sel_registerName.restype = ctypes.c_void_p
    send = ctypes.CFUNCTYPE(ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p)(("objc_msgSend", objc))
    send_string = ctypes.CFUNCTYPE(ctypes.c_char_p, ctypes.c_void_p, ctypes.c_void_p)(("objc_msgSend", objc))
    info = send(objc.objc_getClass(b"NSProcessInfo"), objc.sel_registerName(b"processInfo"))
    host = send(info, objc.sel_registerName(b"hostName"))
    value = send_string(host, objc.sel_registerName(b"UTF8String"))
    if not value:
        raise ValueError("RSD_PAIRING_ANNOUNCEMENT_FAILED")
    name = value.decode("utf-8").rstrip(".")
    return name + "." if name.lower().endswith(".local") else name + ".local."


def local_addresses():
    class Interfaces(ctypes.Structure):
        pass

    Interfaces._fields_ = [
        ("next", ctypes.POINTER(Interfaces)), ("name", ctypes.c_char_p), ("flags", ctypes.c_uint),
        ("address", ctypes.c_void_p), ("netmask", ctypes.c_void_p),
        ("destination", ctypes.c_void_p), ("data", ctypes.c_void_p),
    ]
    libc = ctypes.CDLL(None, use_errno=True)
    libc.getifaddrs.argtypes = [ctypes.POINTER(ctypes.POINTER(Interfaces))]
    libc.getifaddrs.restype = ctypes.c_int
    libc.freeifaddrs.argtypes = [ctypes.POINTER(Interfaces)]
    head = ctypes.POINTER(Interfaces)()
    if libc.getifaddrs(ctypes.byref(head)):
        return []
    try:
        current = head
        addresses = []
        while current:
            interface = current.contents
            eligible = interface.flags & 1 and not interface.flags & 8 and interface.address
            address = ctypes.string_at(interface.address, 8) if eligible else None
            if address and address[1] == socket.AF_INET and address[4] not in (0, 127):
                addresses.append(socket.inet_ntoa(address[4:8]))
            current = interface.next
        return list(dict.fromkeys(addresses))
    finally:
        libc.freeifaddrs(head)


async def send_packet(udp, packet):
    loop = asyncio.get_running_loop()
    await loop.sock_sendto(udp, packet, MULTICAST)
    for address in local_addresses():
        await send_local(udp, packet, address)


async def send_local(udp, packet, address):
    loop = asyncio.get_running_loop()
    try:
        await loop.sock_sendto(udp, packet, (address, 5353))
    except OSError:
        pass


async def publish(control, config, events):
    hostname = local_hostname()
    packet = announcement(config["identifier"], hostname, config["port"], config["txt"])
    goodbye = announcement(config["identifier"], hostname, config["port"], config["txt"], ttl=0)
    names = {SERVICE, f'{config["identifier"]}.{SERVICE}'.lower(), hostname.lower()}
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as udp:
        udp.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        udp.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEPORT, 1)
        udp.bind(("0.0.0.0", 5353))
        udp.setsockopt(socket.IPPROTO_IP, socket.IP_ADD_MEMBERSHIP,
                       socket.inet_aton(MULTICAST[0]) + socket.inet_aton("127.0.0.1"))
        udp.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_IF, socket.inet_aton("127.0.0.1"))
        udp.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_TTL, 255)
        udp.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_LOOP, 1)
        udp.setblocking(False)
        await send_packet(udp, packet)
        events.put_nowait("ready")
        tasks = [
            asyncio.create_task(control.read(1)),
            asyncio.create_task(answer_queries(udp, names, packet)),
            asyncio.create_task(repeat_announcement(udp, packet)),
        ]
        try:
            done, _ = await asyncio.wait(tasks, timeout=180, return_when=asyncio.FIRST_COMPLETED)
            for task in done:
                task.result()
        finally:
            for task in tasks:
                task.cancel()
            await asyncio.gather(*tasks, return_exceptions=True)
            await withdraw(udp, goodbye)


async def withdraw(udp, goodbye):
    try:
        await send_packet(udp, goodbye)
    except OSError:
        pass


def query_records(message, names):
    try:
        return [(kind, group) for name, kind, group in questions(message) if name.lower() in names]
    except (ValueError, UnicodeError, struct.error):
        return []


async def answer_queries(udp, names, packet):
    loop = asyncio.get_running_loop()
    while True:
        message, sender = await loop.sock_recvfrom(udp, 9000)
        relevant = query_records(message, names)
        if not any(kind in (12, 16, 33, 255) for kind, _ in relevant):
            continue
        await loop.sock_sendto(udp, packet, MULTICAST)
        if sender[1] != 5353 or any(group & 0x8000 for _, group in relevant):
            await loop.sock_sendto(udp, packet, sender)


async def repeat_announcement(udp, packet):
    while True:
        await asyncio.sleep(2)
        await send_packet(udp, packet)


async def send_events(writer, events, token):
    while True:
        event = await events.get()
        if event is None:
            return
        payload = {"token": token, "event": event}
        if event == "error":
            payload["message"] = "RSD_PAIRING_ANNOUNCEMENT_FAILED"
        writer.write((json.dumps(payload) + "\n").encode())
        await writer.drain()


async def report_publication(control, config, events):
    try:
        await publish(control, config, events)
    except Exception:
        events.put_nowait("error")
    finally:
        events.put_nowait(None)


async def main():
    config = json.loads(os.environ["SCRIPTING_IPA_PAIRING"])
    reader, writer = await asyncio.wait_for(asyncio.open_connection("127.0.0.1", config["controlPort"]), 5)
    events = asyncio.Queue(maxsize=3)
    sender = asyncio.create_task(send_events(writer, events, config["token"]))
    publisher = asyncio.create_task(report_publication(reader, config, events))
    try:
        await asyncio.wait([sender, publisher], return_when=asyncio.FIRST_COMPLETED)
        await asyncio.wait_for(sender, 2)
    finally:
        sender.cancel()
        publisher.cancel()
        await asyncio.gather(sender, publisher, return_exceptions=True)
        writer.close()
        await writer.wait_closed()


if __name__ == "__main__":
    asyncio.run(main())
