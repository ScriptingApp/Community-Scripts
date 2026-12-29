import asyncio
import plistlib
import struct


HEADER = struct.Struct("<8s4Q")
WORD = struct.Struct("<Q")
MAGIC = b"CFA6LPAA"
STAGING = b"PublicStaging"
WRITE_HEADER = HEADER.size + WORD.size
REQUEST_TIMEOUT = 12


class AfcClient:
    def __init__(self, flow):
        self.flow = flow
        self.pending = b""
        self.sequence = 0

    @classmethod
    async def connect(cls, connect, *, checkin=True):
        async with asyncio.timeout(REQUEST_TIMEOUT):
            flow = await connect()
            client = cls(flow)
            if not checkin:
                return client
            try:
                body = plistlib.dumps({"Label": "IPA-Tool", "ProtocolVersion": "2", "Request": "RSDCheckin"})
                await flow.write(struct.pack("!I", len(body)) + body)
                for expected in ("RSDCheckin", "StartService"):
                    length = int.from_bytes(await client.read(4), "big")
                    if not 0 < length <= 65536:
                        raise ValueError("AFC_CHECKIN_SIZE")
                    response = plistlib.loads(await client.read(length))
                    if not isinstance(response, dict) or response.get("Request") != expected or response.get("Error"):
                        raise ValueError("AFC_CHECKIN_FAILED")
                return client
            except BaseException:
                await client.close()
                raise

    async def read(self, size):
        while len(self.pending) < size:
            data = await self.flow.read()
            if not data:
                raise EOFError("AFC_RESPONSE_EOF")
            self.pending += data
        result, self.pending = self.pending[:size], self.pending[size:]
        return result

    def next_sequence(self):
        sequence = self.sequence
        self.sequence += 1
        return sequence

    async def response(self, sequence, reply=1, accepted=(0,)):
        magic, length, body_start, received, kind = HEADER.unpack(await self.read(HEADER.size))
        if (magic != MAGIC or sequence != received or not HEADER.size <= body_start <= length <= 65536
                or kind not in (1, reply)):
            raise ValueError("AFC_INVALID_FRAME")
        data = await self.read(length - HEADER.size)
        if kind != 1:
            return data
        if len(data) != WORD.size:
            raise ValueError("AFC_INVALID_STATUS")
        status = WORD.unpack(data)[0]
        if status not in accepted:
            raise ValueError(f"AFC_STATUS_{status}")
        if reply != 1:
            raise ValueError("AFC_UNEXPECTED_STATUS")
        return data

    async def request(self, opcode, argument, reply=1, accepted=(0,)):
        sequence = self.next_sequence()
        length = HEADER.size + len(argument)
        async with asyncio.timeout(REQUEST_TIMEOUT):
            await self.flow.write(HEADER.pack(MAGIC, length, length, sequence, opcode) + argument)
            return await self.response(sequence, reply, accepted)

    async def open_file(self, filename, truncate):
        handle = await self.request(13, WORD.pack(3 if truncate else 2) + filename + b"\0", reply=14)
        if len(handle) != WORD.size:
            raise ValueError("AFC_INVALID_FILE_HANDLE")
        return handle

    async def file_size(self, filename):
        entries = (await self.request(10, filename + b"\0", reply=2)).split(b"\0")
        size = dict(zip(entries[::2], entries[1::2])).get(b"st_size", b"")
        if not size.isdigit():
            raise ValueError("AFC_INVALID_FILE_SIZE")
        return int(size)

    async def make_directory(self, path):
        await self.request(9, path + b"\0", accepted=(0, 16))

    async def remove(self, path):
        await self.request(8, path + b"\0", accepted=(0, 8))

    async def seek(self, handle, offset):
        await self.request(17, handle + struct.pack("<QQ", 0, offset))

    async def close_file(self, handle):
        await self.request(20, handle)

    @staticmethod
    def write_buffer(handle, size):
        packet = memoryview(bytearray(WRITE_HEADER + size))
        packet[HEADER.size:WRITE_HEADER] = handle
        return packet, packet[WRITE_HEADER:]

    async def write_file(self, packet, size):
        sequence = self.next_sequence()
        length = WRITE_HEADER + size
        HEADER.pack_into(packet, 0, MAGIC, length, WRITE_HEADER, sequence, 16)
        async with asyncio.timeout(REQUEST_TIMEOUT):
            await self.flow.write(packet[:length])
            await self.response(sequence)

    async def close(self):
        self.flow.close()
