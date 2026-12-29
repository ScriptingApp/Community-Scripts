import ctypes
from functools import cache


LZFSE_MAGIC = (b"bvx-", b"bvxn", b"bvx1", b"bvx2")
LZFSE_END = b"bvx$"
BUFFER_SIZE = 1024 * 1024
DECODE = 1
LZFSE = 0x801
FINALIZE = 1
OK = 0
END = 1


class CompressionStream(ctypes.Structure):
    _fields_ = [
        ("destination", ctypes.c_void_p), ("destination_size", ctypes.c_size_t),
        ("source", ctypes.c_void_p), ("source_size", ctypes.c_size_t),
        ("state", ctypes.c_void_p),
    ]


@cache
def compression_library():
    try:
        library = ctypes.CDLL("/usr/lib/libcompression.dylib")
        for name, arguments in (
            ("compression_stream_init", (ctypes.c_int, ctypes.c_int)),
            ("compression_stream_process", (ctypes.c_int,)),
            ("compression_stream_destroy", ()),
        ):
            function = getattr(library, name)
            function.argtypes = (ctypes.POINTER(CompressionStream), *arguments)
            function.restype = ctypes.c_int
        return library
    except (OSError, AttributeError) as error:
        raise ValueError("AFC_LZFSE_UNAVAILABLE") from error


def refill(source, stream, buffer, address, remaining):
    pending = stream.source_size
    ctypes.memmove(address, stream.source or address, pending)
    count = min(remaining, len(buffer) - pending)
    if count <= 0 or source.readinto(buffer[pending:pending + count]) != count:
        raise ValueError("AFC_INVALID_TF_ARCHIVE")
    stream.source = address
    stream.source_size = pending + count
    return remaining - count


def decode(source, remaining, expected_size, library):
    input_capacity = min(remaining, BUFFER_SIZE)
    output_capacity = min(expected_size + 1, BUFFER_SIZE)
    input_buffer = bytearray(input_capacity)
    output_buffer = bytearray(output_capacity)
    inputs = memoryview(input_buffer)
    outputs = memoryview(output_buffer)
    input_address = ctypes.addressof(ctypes.c_char.from_buffer(input_buffer))
    output_address = ctypes.addressof(ctypes.c_char.from_buffer(output_buffer))
    stream = CompressionStream()
    handle = ctypes.byref(stream)
    if library.compression_stream_init(handle, DECODE, LZFSE) != OK:
        raise ValueError("AFC_LZFSE_UNAVAILABLE")
    try:
        needs_input = True
        while True:
            if needs_input and remaining:
                remaining = refill(source, stream, inputs, input_address, remaining)
            available = stream.source_size
            stream.destination = output_address
            stream.destination_size = output_capacity
            status = library.compression_stream_process(handle, FINALIZE if not remaining else 0)
            produced = output_capacity - stream.destination_size
            if status not in (OK, END) or (status == END and (remaining or stream.source_size)):
                raise ValueError("AFC_INVALID_TF_ARCHIVE")
            stalled = not produced and stream.source_size == available
            if status == OK and stalled and (not remaining or available == input_capacity):
                raise ValueError("AFC_INVALID_TF_ARCHIVE")
            if produced:
                yield outputs[:produced]
            if status == END:
                return
            needs_input = not stream.source_size or stalled
    finally:
        library.compression_stream_destroy(handle)
