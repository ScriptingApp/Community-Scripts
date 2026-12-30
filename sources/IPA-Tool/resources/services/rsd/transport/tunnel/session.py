import asyncio
import ipaddress
import json
import secrets
import socket
import struct
from collections import deque


MAGIC = b"CDTunnel"
MAX_MTU = 16000
TCP_HEADER = struct.Struct("!HHIIBBHHH")
IP_HEADER = struct.Struct("!IHBB16s16s")
PSEUDO_SUFFIX = struct.Struct("!I3xB")
MASK = (1 << 32) - 1
FIN, SYN, RST, PUSH, ACK = 1, 2, 4, 8, 16
WINDOW_SHIFT = 4
RECEIVE_CAPACITY = 512 * 1024
SEND_CAPACITY = 512 * 1024
BUFFERED_CAPACITY = 2 * 1024 * 1024
RETRANSMIT_SECONDS = 0.65


def checksum(data):
    # Fold the whole buffer in C. A left shift pads an odd final byte with zero.
    total = int.from_bytes(data, "big")
    if not total:
        return b"\xff\xff"
    remainder = total % 0xFFFF
    if len(data) & 1:
        remainder = (remainder << 8) % 0xFFFF
    return ((-remainder) % 0xFFFF).to_bytes(2, "big")


def tcp_packet(source, destination, local, remote, sequence, acknowledgement, flags, window, data=b"", options=b"",
               packet_checksum=checksum):
    offset = (TCP_HEADER.size + len(options)) // 4
    segment = TCP_HEADER.pack(local, remote, sequence & MASK, acknowledgement & MASK, offset << 4, flags, window, 0, 0)
    segment += options + data
    pseudo = source + destination + PSEUDO_SUFFIX.pack(len(segment), 6)
    segment = segment[:16] + packet_checksum(pseudo + segment) + segment[18:]
    return IP_HEADER.pack(6 << 28, len(segment), 6, 64, source, destination) + segment


def peer_options(options, default_mss):
    mss, shift = default_mss, None
    cursor = 0
    while cursor < len(options):
        kind = options[cursor]
        cursor += 1
        if kind == 0:
            break
        if kind == 1:
            continue
        if cursor == len(options):
            break
        length = options[cursor] - 2
        cursor += 1
        if length < 0 or cursor + length > len(options):
            break
        if kind == 2 and length == 2:
            mss = max(64, min(mss, int.from_bytes(options[cursor:cursor + 2], "big")))
        elif kind == 3 and length == 1:
            shift = min(14, options[cursor])
        cursor += length
    return mss, shift


class Tunnel:
    @classmethod
    async def from_connection(cls, reader, writer, packet_checksum=checksum, send_mtu_limit=None):
        try:
            request = json.dumps({"type": "clientHandshakeRequest", "mtu": MAX_MTU}).encode()
            writer.write(MAGIC + struct.pack("!H", len(request)) + request)
            await asyncio.wait_for(writer.drain(), 4)
            header = await asyncio.wait_for(reader.readexactly(10), 4)
            length = int.from_bytes(header[8:], "big")
            if header[:8] != MAGIC or not 0 < length <= 8192:
                raise ValueError("CDTUNNEL_INVALID_HEADER")
            reply = json.loads(await asyncio.wait_for(reader.readexactly(length), 4))
            client = reply["clientParameters"]
            source = ipaddress.IPv6Address(client["address"]).packed
            destination = ipaddress.IPv6Address(reply["serverAddress"]).packed
            mtu = int(client["mtu"])
            rsd = int(reply["serverRSDPort"])
            if not 1280 <= mtu <= MAX_MTU or not 0 < rsd <= 65535:
                raise ValueError("CDTUNNEL_INVALID_PARAMETERS")
            send_mtu = min(mtu, send_mtu_limit) if send_mtu_limit is not None else mtu
            return cls(reader, writer, source, destination, mtu, rsd, packet_checksum, send_mtu)
        except BaseException:
            writer.close()
            raise

    def __init__(self, reader, writer, source, destination, mtu, rsd, packet_checksum=checksum, send_mtu=None):
        self.reader = reader
        self.writer = writer
        self.source = source
        self.destination = destination
        self.mtu = mtu
        self.send_mtu = mtu if send_mtu is None else send_mtu
        self.rsd = rsd
        self.packet_checksum = packet_checksum
        self.preferred_write_size = self._preferred_write_size()
        self.flows = {}
        self.receive = asyncio.create_task(self._receive())

    def _preferred_write_size(self):
        headers = IP_HEADER.size + TCP_HEADER.size
        payload = self.mtu - headers
        ssl_object = self.writer.get_extra_info("ssl_object")
        sock = self.writer.get_extra_info("socket")
        cipher = ssl_object.cipher() if ssl_object is not None else None
        option = getattr(socket, "TCP_MAXSEG", None)
        if sock is None or option is None or not cipher or cipher[0] != "PSK-AES128-GCM-SHA256":
            return payload
        try:
            outer_mss = sock.getsockopt(socket.IPPROTO_TCP, option)
        except OSError:
            return payload
        # Allow one inner packet and its TLS 1.2 GCM overhead to fit three outer segments.
        aligned = 3 * outer_mss - headers - (5 + 8 + 16)
        return min(payload, aligned) if aligned >= 8 * 1024 else payload

    async def _receive(self):
        try:
            while True:
                raw_header = await self.reader.readexactly(IP_HEADER.size)
                version, length, proto, _, source, destination = IP_HEADER.unpack(raw_header)
                if version >> 28 != 6 or length + IP_HEADER.size > self.mtu:
                    raise ValueError("CDTUNNEL_INVALID_PACKET")
                body = await self.reader.readexactly(length)
                if proto != 6 or source != self.destination or destination != self.source or length < TCP_HEADER.size:
                    continue
                if self.packet_checksum(source + destination + PSEUDO_SUFFIX.pack(length, 6) + body) != b"\0\0":
                    continue
                remote, local, sequence, acknowledgement, offset, flags, window, _, _ = TCP_HEADER.unpack_from(body)
                tcp_length = (offset >> 4) * 4
                flow = self.flows.get(local)
                if flow and flow.remote == remote and TCP_HEADER.size <= tcp_length <= length:
                    flow.receive(sequence, acknowledgement, flags, window, body[TCP_HEADER.size:tcp_length], body[tcp_length:])
        finally:
            for flow in tuple(self.flows.values()):
                flow.fail(ConnectionError("CDTUNNEL_DISCONNECTED"))
            self.writer.close()

    async def open(self, remote):
        if self.receive.done():
            raise ConnectionError("CDTUNNEL_DISCONNECTED")
        if len(self.flows) >= 16:
            raise ConnectionError("CDTUNNEL_CONNECTION_LIMIT")
        while True:
            local = 49152 + secrets.randbelow(16384)
            if local not in self.flows:
                break
        flow = TcpStream(self, local, remote)
        self.flows[local] = flow
        try:
            await flow.connect()
            return flow
        except BaseException:
            flow.close(reset=True)
            raise

    async def close(self):
        self.receive.cancel()
        self.writer.close()
        await asyncio.gather(self.receive, return_exceptions=True)
        try:
            await asyncio.wait_for(self.writer.wait_closed(), 1)
        except (OSError, TimeoutError):
            pass

    def tls_info(self):
        return self.writer.tls_info()


class TcpStream:
    def __init__(self, tunnel, local, remote):
        self.tunnel = tunnel
        self.local = local
        self.remote = remote
        self.packet_checksum = getattr(tunnel, "packet_checksum", checksum)
        self.mss = tunnel.send_mtu - IP_HEADER.size - TCP_HEADER.size
        self.remote_shift = 0
        self.receive_shift = 0
        self.acked = self.next = secrets.randbits(32)
        self.peer_next = None
        self.peer_window = 0
        self.change = asyncio.Event()
        self.readable = asyncio.Event()
        self.confirmed = asyncio.Event()
        self.uploads = deque()
        self.upload_end = self.next
        self.upload_task = None
        self.chunks = deque()
        self.queued = 0
        self.advertised = 0
        self.error = None
        self.peer_finished = False
        self.closed = False

    def _packet(self, sequence, flags, data=b"", options=b""):
        available = RECEIVE_CAPACITY - self.queued
        window = min(0xFFFF, available >> (0 if flags & SYN else self.receive_shift))
        self.advertised = window << self.receive_shift
        return tcp_packet(self.tunnel.source, self.tunnel.destination, self.local, self.remote,
                          sequence, self.peer_next or 0, flags, window, data, options, self.packet_checksum)

    def _send_ack(self):
        self.tunnel.writer.write(self._packet(self.next, ACK))

    async def connect(self):
        initial = self.next
        self.next += 1
        options = struct.pack("!BBHBBBB", 2, 4, self.mss, 1, 3, 3, WINDOW_SHIFT)
        async with asyncio.timeout(8):
            while self.peer_next is None:
                self._check_error()
                self.change.clear()
                self.tunnel.writer.write(self._packet(initial, SYN, options=options))
                await self.tunnel.writer.drain()
                await self._await_change(1.0)
        self._check_error()

    def receive(self, sequence, acknowledgement, flags, window, options, data):
        if self.closed:
            return
        advance = (acknowledgement - self.acked) & MASK
        if flags & RST and (sequence == self.peer_next or (self.peer_next is None and flags & ACK and advance == 1)):
            self.fail(ConnectionResetError("TUNNEL_TCP_RESET"))
        if flags & RST:
            return
        if self.peer_next is None and (flags & (SYN | ACK) != (SYN | ACK) or advance != 1):
            return
        if self.peer_next is None:
            self.mss, shift = peer_options(options, self.mss)
            self.remote_shift = shift or 0
            self.receive_shift = WINDOW_SHIFT if shift is not None else 0
            self.peer_next = (sequence + 1) & MASK
            self.acked += 1
            self.peer_window = window
            self._send_ack()
            self.change.set()
            return
        if flags & SYN:
            self._send_ack()
            return
        if flags == ACK and not data and sequence == ((self.peer_next - 1) & MASK):
            self._send_ack()
            return
        if flags & ACK:
            self._receive_ack(advance, window)
        if not data and not flags & FIN:
            return
        self._receive_data(sequence, data, flags & FIN)
        self._send_ack()

    def _receive_ack(self, advance, window):
        if advance > self.next - self.acked:
            return
        self.acked += advance
        if advance:
            self.confirmed.set()
        scaled = window << self.remote_shift
        if advance or self.peer_window != scaled:
            self.peer_window = scaled
            self.change.set()

    def _receive_data(self, sequence, data, finished):
        available = RECEIVE_CAPACITY - self.queued
        if sequence != self.peer_next or self.peer_finished or len(data) > min(available, self.advertised):
            return
        if data:
            self.chunks.append(data)
            self.queued += len(data)
            self.peer_next = (self.peer_next + len(data)) & MASK
        if finished:
            self.peer_finished = True
            self.peer_next = (self.peer_next + 1) & MASK
        self.readable.set()

    def _check_error(self):
        if self.error:
            raise self.error
        if self.closed:
            raise ConnectionError("TUNNEL_TCP_CLOSED")

    async def _await_change(self, seconds):
        try:
            await asyncio.wait_for(self.change.wait(), seconds)
        except TimeoutError:
            return False
        return True

    def _retransmit(self, send, limit):
        if self.acked < self.next:
            send(self.acked, min(self.next, self.acked + max(1, self.peer_window)))
        elif self.next < limit:
            send(self.next, self.next + 1)
            self.next += 1

    async def write(self, data):
        if not data:
            return
        if self.upload_task is not None:
            end = await self.buffer(data)
            await self.confirm_delivery(end, timeout=30)
            return
        offset = self.next
        limit = offset + len(data)

        def send(start, end):
            self._send_data(data, offset, start, end)

        deadline = asyncio.get_running_loop().time() + 30
        async with asyncio.timeout_at(deadline):
            while self.acked < limit:
                self._check_error()
                self.change.clear()
                credit = min(self.peer_window, SEND_CAPACITY) - (self.next - self.acked)
                end = min(limit, self.next + max(0, credit))
                if end > self.next:
                    self._send_data(data, offset, self.next, end)
                    self.next = end
                    await self.tunnel.writer.drain()
                if self.acked == limit:
                    return
                if await self._await_change(RETRANSMIT_SECONDS):
                    continue
                self._retransmit(send, limit)
                await self.tunnel.writer.drain()

    async def buffer(self, data):
        self._check_error()
        if len(data) > BUFFERED_CAPACITY:
            raise ValueError("CDTUNNEL_UPLOAD_SIZE")
        if self.upload_task is None:
            self.upload_end = self.next
            self.upload_task = asyncio.create_task(self._upload())
        end = self.upload_end + len(data)
        self._discard_confirmed()
        while self.uploads and end - self.uploads[0][0] > BUFFERED_CAPACITY:
            offset, first = self.uploads[0]
            await self.confirm_delivery(offset + len(first), timeout=30)
            self._discard_confirmed()
        self.uploads.append((self.upload_end, data))
        self.upload_end = end
        self.change.set()
        return end

    async def confirm_delivery(self, end, timeout=None):
        async with asyncio.timeout(timeout):
            while not self.delivery_confirmed(end):
                self._check_error()
                self.confirmed.clear()
                await self.confirmed.wait()
        if timeout is not None:
            self._check_error()

    def delivery_confirmed(self, end):
        return self.acked >= end

    def _discard_confirmed(self):
        while self.uploads and self.uploads[0][0] + len(self.uploads[0][1]) <= self.acked:
            self.uploads.popleft()

    async def _upload(self):
        try:
            while True:
                self._check_error()
                self.change.clear()
                self._discard_confirmed()
                end = min(self.upload_end, self.acked + self.peer_window)
                if end > self.next:
                    self._send_upload(self.next, end)
                    self.next = end
                    await self.tunnel.writer.drain()
                if min(self.upload_end, self.acked + self.peer_window) > self.next:
                    continue
                if self.acked == self.upload_end:
                    await self.change.wait()
                    continue
                if await self._await_change(RETRANSMIT_SECONDS):
                    continue
                self._retransmit(self._send_upload, self.upload_end)
                await self.tunnel.writer.drain()
        except (OSError, RuntimeError, ValueError) as error:
            self.fail(error)

    def _send_upload(self, start, end):
        for offset, data in self.uploads:
            stop = min(end, offset + len(data))
            if stop > start:
                self._send_data(data, offset, max(start, offset), stop, buffered=True)
            if stop == end:
                return

    def _send_data(self, data, offset, start, end, buffered=False):
        mss = min(self.mss, self.tunnel.preferred_write_size) if buffered else self.mss
        packets = []
        for sequence in range(start, end, mss):
            stop = min(sequence + mss, end)
            chunk = data[sequence - offset:stop - offset]
            if isinstance(chunk, memoryview):
                chunk = bytes(chunk)
            flags = ACK | PUSH if not buffered or stop == end else ACK
            packets.append(self._packet(sequence, flags, chunk))
        self.tunnel.writer.writelines(packets)

    async def read(self):
        while not self.chunks:
            self._check_error()
            if self.peer_finished:
                return b""
            self.readable.clear()
            await self.readable.wait()
        chunks = []
        length = 0
        while self.chunks and length < 64 * 1024:
            chunk = self.chunks.popleft()
            chunks.append(chunk)
            length += len(chunk)
        self.queued -= length
        if self.advertised < self.mss or RECEIVE_CAPACITY - self.queued - self.advertised >= 64 * 1024:
            self._send_ack()
        return b"".join(chunks)

    def fail(self, error):
        self.error = error
        self.change.set()
        self.confirmed.set()
        self.readable.set()

    def close(self, reset=False):
        if self.closed:
            return
        self.closed = True
        if self.upload_task is not None:
            self.upload_task.cancel()
            self.uploads.clear()
        if self.peer_next is not None and not self.error and not self.tunnel.writer.is_closing():
            self.tunnel.writer.write(self._packet(self.next, (RST if reset else FIN) | ACK))
        self.tunnel.flows.pop(self.local, None)
        self.change.set()
        self.confirmed.set()
        self.readable.set()
