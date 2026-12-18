import asyncio
from contextlib import closing
from dataclasses import dataclass
import struct
from zlib import crc32

from .lzfse import BUFFER_SIZE, LZFSE_END, LZFSE_MAGIC, compression_library, decode


END = struct.Struct("<4s4H2IH")
CENTRAL = struct.Struct("<4s6H3I5H2I")
LOCAL = struct.Struct("<4s5H3I2H")
DESCRIPTOR = struct.Struct("<3I")
ZIP32_MAX = 0xFFFFFFFF
COUNT_MAX = 0xFFFF
MAX_DIRECTORY_SIZE = 32 * 1024 * 1024
UTF8 = 0x800
HAS_DESCRIPTOR = 8
INVALID = "AFC_INVALID_TF_ARCHIVE"
UNSUPPORTED = "AFC_UNSUPPORTED_TF_ARCHIVE"
TOO_LARGE = "AFC_TF_ARCHIVE_ZIP64_REQUIRED"


def read(source, size):
    data = source.read(size)
    if len(data) != size:
        raise ValueError(INVALID)
    return data


def read_at(source, offset, size):
    source.seek(offset)
    return read(source, size)


def directory(source, size):
    if size < END.size:
        raise ValueError(INVALID)
    start = max(0, size - END.size - COUNT_MAX)
    tail = read_at(source, start, size - start)
    match = len(tail)
    while (match := tail.rfind(b"PK\x05\x06", 0, match)) >= 0:
        if match + END.size > len(tail):
            continue
        _, disk, central_disk, disk_count, count, length, offset, comment_size = END.unpack_from(tail, match)
        if match + END.size + comment_size != len(tail):
            continue
        if COUNT_MAX in (disk_count, count) or ZIP32_MAX in (offset, length):
            raise ValueError(TOO_LARGE)
        if disk or central_disk or disk_count != count or offset + length != start + match:
            raise ValueError(UNSUPPORTED)
        if not count or length < count * CENTRAL.size:
            raise ValueError(INVALID)
        if length > MAX_DIRECTORY_SIZE:
            raise ValueError(UNSUPPORTED)
        return offset, length, count, tail[match + END.size:]
    raise ValueError(INVALID)


def check_extra(extra):
    offset = 0
    while offset < len(extra):
        if offset + 4 > len(extra):
            raise ValueError(INVALID)
        kind, size = struct.unpack_from("<HH", extra, offset)
        offset += 4 + size
        if offset > len(extra):
            raise ValueError(INVALID)
        if kind == 0x0001:
            raise ValueError(TOO_LARGE)
        if kind == 0x9901:
            raise ValueError(UNSUPPORTED)


@dataclass(slots=True)
class Member:
    central: list
    name: bytes
    extra: bytes
    comment: bytes
    data_offset: int = 0

    @property
    def offset(self):
        return self.central[16]

    @property
    def convert(self):
        return self.central[4] == 99

    @property
    def crc(self):
        return self.central[7]

    @property
    def compressed_size(self):
        return self.central[8]

    @property
    def output_size(self):
        return self.central[9] if self.convert else self.compressed_size

    @property
    def extra_size(self):
        return self.data_offset - self.offset - LOCAL.size - len(self.name)

    @property
    def output_span(self):
        return LOCAL.size + len(self.name) + self.extra_size + self.output_size

    def local_header(self, extra):
        _, _, version, flags, method, time, date, crc, _, size, *_ = self.central
        return LOCAL.pack(b"PK\x03\x04", version, flags & ~HAS_DESCRIPTOR,
                          0 if self.convert else method, time, date, crc, self.output_size, size,
                          len(self.name), len(extra)) + self.name + extra

    def central_header(self, offset):
        fields = self.central.copy()
        fields[3] &= ~HAS_DESCRIPTOR
        fields[4] = 0 if self.convert else fields[4]
        fields[8] = self.output_size
        fields[16] = offset
        return CENTRAL.pack(*fields) + self.name + self.extra + self.comment


def read_member(source, end):
    if source.tell() + CENTRAL.size > end:
        raise ValueError(INVALID)
    fields = list(CENTRAL.unpack(read(source, CENTRAL.size)))
    (signature, _, _, flags, method, _, _, _, compressed, size,
     name_size, extra_size, comment_size, disk, _, _, offset) = fields
    if signature != b"PK\x01\x02" or not name_size or source.tell() + name_size + extra_size + comment_size > end:
        raise ValueError(INVALID)
    if ZIP32_MAX in (compressed, size, offset):
        raise ValueError(TOO_LARGE)
    allowed_flags = UTF8 | HAS_DESCRIPTOR | (6 if method == 8 else 0)
    if disk or flags & ~allowed_flags or method not in (0, 8, 99):
        raise ValueError(UNSUPPORTED)
    name, extra, comment = read(source, name_size), read(source, extra_size), read(source, comment_size)
    if (b"\0" in name or b"\\" in name or any(part in (b"", b".", b"..") for part in name.rstrip(b"/").split(b"/"))
            or (method == 0 and compressed != size)):
        raise ValueError(INVALID)
    check_extra(extra)
    return Member(fields, name, extra, comment)


def check_descriptor(source, end, limit, expected):
    if end + DESCRIPTOR.size > limit:
        raise ValueError(INVALID)
    data = read_at(source, end, min(DESCRIPTOR.size + 4, limit - end))
    if DESCRIPTOR.unpack_from(data) == expected:
        return
    if len(data) == DESCRIPTOR.size + 4 and data.startswith(b"PK\x07\x08") and DESCRIPTOR.unpack_from(data, 4) == expected:
        return
    raise ValueError(INVALID)


def inspect_local(source, member, limit):
    if member.offset + LOCAL.size > limit:
        raise ValueError(INVALID)
    signature, _, flags, method, _, _, crc, compressed, size, name_size, extra_size = LOCAL.unpack(
        read_at(source, member.offset, LOCAL.size))
    (_, _, _, central_flags, central_method, _, _, expected_crc, expected_compressed,
     expected_size, *_) = member.central
    data_offset = source.tell() + name_size + extra_size
    end = data_offset + expected_compressed
    if (signature != b"PK\x03\x04" or flags != central_flags or method != central_method or end > limit
            or name_size != len(member.name) or read(source, name_size) != member.name):
        raise ValueError(INVALID)
    extra = read(source, extra_size)
    check_extra(extra)
    expected = (expected_crc, expected_compressed, expected_size)
    actual = (crc, compressed, size)
    if flags & HAS_DESCRIPTOR and any(value not in (0, wanted) for value, wanted in zip(actual, expected)):
        raise ValueError(INVALID)
    if flags & HAS_DESCRIPTOR:
        check_descriptor(source, end, limit, expected)
    elif actual != expected:
        raise ValueError(INVALID)
    if member.convert:
        check_lzfse_frame(source, data_offset, expected_compressed, expected_size)
    member.data_offset = data_offset


def check_lzfse_frame(source, offset, compressed, size):
    if not size and compressed == 4 and read_at(source, offset, 4) == LZFSE_END:
        return
    if (compressed < 8 or read_at(source, offset, 4) not in LZFSE_MAGIC
            or read_at(source, offset + compressed - 4, 4) != LZFSE_END):
        raise ValueError(UNSUPPORTED)


def zip32_size(size):
    if not 0 <= size < ZIP32_MAX:
        raise ValueError(TOO_LARGE)
    return size


@dataclass(slots=True)
class ArchivePlan:
    members: list
    central_offset: int
    central_size: int
    comment: bytes
    library: object

    @property
    def total(self):
        return self.central_offset + self.central_size + END.size + len(self.comment)

    def chunks(self, source):
        for member in self.members:
            source.seek(member.data_offset - member.extra_size)
            yield member.local_header(read(source, member.extra_size))
            if member.convert:
                yield from decoded(source, member, self.library)
            else:
                remaining = member.output_size
                while remaining:
                    data = read(source, min(BUFFER_SIZE, remaining))
                    remaining -= len(data)
                    yield data
        offset = 0
        for member in self.members:
            yield member.central_header(offset)
            offset += member.output_span
        count = len(self.members)
        yield END.pack(b"PK\x05\x06", 0, 0, count, count, self.central_size,
                       self.central_offset, len(self.comment)) + self.comment


def decoded(source, member, library):
    total = checksum = 0
    with closing(decode(source, member.compressed_size, member.output_size, library)) as blocks:
        for block in blocks:
            total += len(block)
            if total > member.output_size:
                raise ValueError(INVALID)
            checksum = crc32(block, checksum)
            yield block
    if total != member.output_size or checksum != member.crc:
        raise ValueError(INVALID)


async def inspect_archive(source, size):
    offset, length, count, comment = directory(source, size)
    end = offset + length
    source.seek(offset)
    members = []
    names = set()
    for index in range(count):
        if index % 128 == 0:
            await asyncio.sleep(0)
        member = read_member(source, end)
        if member.name in names or member.offset >= offset:
            raise ValueError(INVALID)
        names.add(member.name)
        members.append(member)
    if source.tell() != end:
        raise ValueError(INVALID)
    ordered = sorted(members, key=lambda member: member.offset)
    for index, member in enumerate(ordered):
        if index % 128 == 0:
            await asyncio.sleep(0)
        limit = ordered[index + 1].offset if index + 1 < count else offset
        inspect_local(source, member, limit)
    if not any(member.convert for member in members):
        return None
    output_offset = zip32_size(sum(member.output_span for member in members))
    zip32_size(output_offset + length + END.size + len(comment))
    return ArchivePlan(members, output_offset, length, comment, compression_library())
