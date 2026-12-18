import asyncio
import ctypes as ffi
import os
import socket
import sys
from collections import deque


POINTER = ffi.c_void_p
INTEGER = ffi.c_int
STRING = ffi.c_char_p
PSK_CALLBACK = ffi.CFUNCTYPE(ffi.c_uint, POINTER, STRING, POINTER, ffi.c_uint, POINTER, ffi.c_uint)
CIPHERS = b"PSK-AES128-GCM-SHA256:PSK-AES256-CBC-SHA384:PSK-AES128-CBC-SHA"
WANT_READ, WANT_WRITE, ZERO_RETURN = 2, 3, 6
SET_MIN_VERSION, SET_MAX_VERSION = 123, 124
TLS_1_2 = 0x0303
MAX_PENDING = 8 * 1024 * 1024


class ImageInfo(ffi.Structure):
    _fields_ = [("file", STRING), ("base", POINTER), ("symbol", STRING), ("address", POINTER)]


def bind(library, name, result, *arguments):
    function = getattr(library, name)
    function.restype = result
    function.argtypes = arguments
    return function


def accelerated_checksum(reference, limit):
    try:
        library = ffi.CDLL("/System/Library/Frameworks/Accelerate.framework/Accelerate")
        convert = bind(library, "vDSP_vfltu16D", None, POINTER, ffi.c_long, POINTER, ffi.c_long, ffi.c_ulong)
        accumulate = bind(library, "vDSP_sveD", None, POINTER, ffi.c_long, POINTER, ffi.c_ulong)
    except (OSError, AttributeError) as error:
        raise RuntimeError("RSD_CTYPES_ACCELERATE_UNAVAILABLE") from error
    values = (ffi.c_double * (limit // 2))()
    total = ffi.c_double()
    output = ffi.byref(total)
    odd_shift = 8 if sys.byteorder == "big" else 0

    def native(data):
        if not 128 <= len(data) <= limit:
            return reference(data)
        count = len(data) // 2
        address = ffi.addressof(ffi.c_char.from_buffer(data)) if isinstance(data, bytearray) else data
        convert(address, 1, values, 1, count)
        accumulate(values, 1, output, count)
        value = int(total.value)
        if len(data) & 1:
            value += data[-1] << odd_shift
        return ((-value) % 65535).to_bytes(2, sys.byteorder) if value else b"\xff\xff"

    for packet in (bytes(limit), b"\xff" * limit, os.urandom(limit - 1), os.urandom(limit)):
        if native(packet) != reference(packet) or native(bytearray(packet)) != reference(packet):
            raise RuntimeError("RSD_CTYPES_CHECKSUM_MISMATCH")
    return native


def process_library():
    process = ffi.CDLL(None)
    image = ImageInfo()
    locate = bind(process, "dladdr", INTEGER, POINTER, ffi.POINTER(ImageInfo))
    symbol = getattr(process, "SSL_connect", None)
    if (symbol is not None and locate(ffi.cast(symbol, POINTER), ffi.byref(image))
            and image.file and image.file.endswith(b"/openssl.framework/openssl")):
        return process

    executable = ffi.create_string_buffer(4096)
    size = ffi.c_uint(len(executable))
    path = bind(process, "_NSGetExecutablePath", INTEGER, POINTER, ffi.POINTER(ffi.c_uint))
    if path(executable, ffi.byref(size)) != 0:
        raise RuntimeError("RSD_CTYPES_EXECUTABLE_PATH")
    framework = os.path.join(os.path.dirname(os.path.realpath(os.fsdecode(executable.value))),
                             "Frameworks", "openssl.framework", "openssl")
    return ffi.CDLL(framework, mode=os.RTLD_LOCAL | os.RTLD_NOLOAD)


class OpenSSL:
    def __init__(self, library=None):
        library = process_library() if library is None else library
        self.version = bind(library, "OpenSSL_version", STRING, INTEGER)(0).decode("ascii")
        self.client = bind(library, "TLS_client_method", POINTER)
        self.create_context = bind(library, "SSL_CTX_new", POINTER, POINTER)
        self.free_context = bind(library, "SSL_CTX_free", None, POINTER)
        self.control = bind(library, "SSL_CTX_ctrl", ffi.c_long, POINTER, INTEGER, ffi.c_long, POINTER)
        self.ciphers = bind(library, "SSL_CTX_set_cipher_list", INTEGER, POINTER, STRING)
        self.set_psk = bind(library, "SSL_CTX_set_psk_client_callback", None, POINTER, PSK_CALLBACK)
        self.create = bind(library, "SSL_new", POINTER, POINTER)
        self.free = bind(library, "SSL_free", None, POINTER)
        self.set_socket = bind(library, "SSL_set_fd", INTEGER, POINTER, INTEGER)
        self.connect = bind(library, "SSL_connect", INTEGER, POINTER)
        self.read = bind(library, "SSL_read", INTEGER, POINTER, POINTER, INTEGER)
        self.write = bind(library, "SSL_write", INTEGER, POINTER, STRING, INTEGER)
        self.clear_error = bind(library, "ERR_clear_error", None)
        self.error = bind(library, "SSL_get_error", INTEGER, POINTER, INTEGER)
        self.current_cipher = bind(library, "SSL_get_current_cipher", POINTER, POINTER)
        self.cipher_name = bind(library, "SSL_CIPHER_get_name", STRING, POINTER)
        self.protocol = bind(library, "SSL_get_version", STRING, POINTER)


async def wait_socket(loop, descriptor, error):
    readable = error == WANT_READ
    ready = loop.create_future()
    add = loop.add_reader if readable else loop.add_writer
    remove = loop.remove_reader if readable else loop.remove_writer

    def resume():
        if not ready.done():
            ready.set_result(None)

    add(descriptor, resume)
    try:
        await ready
    finally:
        remove(descriptor)


async def connect_socket(loop, host, port):
    addresses = await loop.getaddrinfo(host, port, type=socket.SOCK_STREAM)
    last_error = None
    for family, kind, protocol, _, address in addresses:
        transport = socket.socket(family, kind, protocol)
        connected = False
        try:
            transport.setblocking(False)
            transport.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
            if sys.platform in ("ios", "darwin"):
                transport.setsockopt(socket.SOL_SOCKET, getattr(socket, "SO_NOSIGPIPE", 0x1022), 1)
            await loop.sock_connect(transport, address)
            connected = True
            return transport
        except OSError as error:
            last_error = error
        finally:
            if not connected:
                transport.close()
    raise ConnectionError("RSD_CTYPES_SOCKET") from last_error


async def open_connection(host, port, key):
    if len(key) != 32:
        raise ValueError("RSD_CTYPES_PSK_SIZE")
    try:
        engine = OpenSSL()
    except (AttributeError, OSError, RuntimeError) as error:
        raise RuntimeError("RSD_CTYPES_OPENSSL_UNAVAILABLE") from error

    @PSK_CALLBACK
    def provide_key(_connection, _hint, identity, identity_size, output, output_size):
        if not identity_size or output_size < len(key):
            return 0
        ffi.memset(identity, 0, 1)
        ffi.memmove(output, key, len(key))
        return len(key)

    loop = asyncio.get_running_loop()
    context = engine.create_context(engine.client())
    if not context:
        raise RuntimeError("RSD_CTYPES_CONTEXT")
    connection = None
    transport = None
    owned = False
    try:
        if not (engine.control(context, SET_MIN_VERSION, TLS_1_2, None)
                and engine.control(context, SET_MAX_VERSION, TLS_1_2, None)
                and engine.ciphers(context, CIPHERS)):
            raise RuntimeError("RSD_CTYPES_TLS_OPTIONS")
        engine.set_psk(context, provide_key)
        connection = engine.create(context)
        if not connection:
            raise RuntimeError("RSD_CTYPES_HANDLE")
        async with asyncio.timeout(9):
            transport = await connect_socket(loop, host, port)
            if engine.set_socket(connection, transport.fileno()) != 1:
                raise RuntimeError("RSD_CTYPES_BIND_FD")
            while True:
                engine.clear_error()
                result = engine.connect(connection)
                if result == 1:
                    break
                error = engine.error(connection, result)
                if error not in (WANT_READ, WANT_WRITE):
                    raise ConnectionError(f"RSD_CTYPES_HANDSHAKE_{error}")
                await wait_socket(loop, transport.fileno(), error)

        cipher = engine.cipher_name(engine.current_cipher(connection))
        if cipher not in CIPHERS.split(b":") or engine.protocol(connection) != b"TLSv1.2":
            raise ConnectionError("RSD_CTYPES_NEGOTIATION")
        stream = NativeStream(loop, transport, engine, connection, provide_key, cipher.decode("ascii"))
        stream.start()
        owned = True
        return stream.reader, stream
    except TimeoutError as error:
        code = "RSD_CTYPES_TCP_TIMEOUT" if transport is None else "RSD_CTYPES_TLS_TIMEOUT"
        raise TimeoutError(code) from error
    finally:
        engine.free_context(context)
        if not owned and connection:
            engine.free(connection)
        if not owned and transport is not None:
            transport.close()


class NativeStream:
    def __init__(self, loop, transport, engine, connection, psk_callback, cipher):
        self.loop = loop
        self.transport = transport
        self.engine = engine
        self.connection = connection
        self.psk_callback = psk_callback
        self.negotiated = cipher
        self.descriptor = transport.fileno()
        self.reader = asyncio.StreamReader(limit=256 * 1024)
        self.reader.set_transport(self)
        self.buffer = ffi.create_string_buffer(64 * 1024)
        self.pending = deque()
        self.queued = 0
        self.sent = asyncio.Event()
        self.paused = False
        self.blocked = False
        self.failure = None

    def start(self):
        self.loop.add_reader(self.descriptor, self.read_ready)

    def cipher(self):
        return (self.negotiated, "TLSv1.2", None)

    def get_extra_info(self, name, default=None):
        if name == "ssl_object":
            return self
        if name == "socket":
            return self.transport
        return default

    def is_closing(self):
        return self.connection is None

    def pause_reading(self):
        self.paused = True
        if not self.is_closing():
            self.loop.remove_reader(self.descriptor)

    def resume_reading(self):
        self.paused = False
        if not self.is_closing() and not self.blocked:
            self.start()
            self.loop.call_soon(self.read_ready)

    def read_ready(self):
        while not self.is_closing() and not self.paused and not self.blocked:
            self.engine.clear_error()
            count = self.engine.read(self.connection, self.buffer, len(self.buffer))
            if count > 0:
                self.reader.feed_data(self.buffer[:count])
                continue
            error = self.engine.error(self.connection, count)
            if error == WANT_READ:
                return
            self.close(None if error == ZERO_RETURN else ConnectionError(f"RSD_CTYPES_READ_{error}"))

    def write(self, data):
        self.writelines((data,))

    def writelines(self, packets):
        if self.is_closing():
            raise self.failure or ConnectionError("RSD_CTYPES_CLOSED")
        for packet in packets:
            if not packet:
                continue
            self.queued += len(packet)
            if self.queued > MAX_PENDING:
                self.close(BufferError("RSD_CTYPES_WRITE_LIMIT"))
                raise self.failure
            self.pending.append(packet)
        if not self.pending:
            return
        self.sent.clear()
        if not self.blocked:
            self.flush()

    def flush(self):
        while self.pending and not self.is_closing():
            packet = self.pending[0]
            self.engine.clear_error()
            count = self.engine.write(self.connection, packet, len(packet))
            if count == len(packet):
                self.queued -= count
                self.pending.popleft()
                continue
            error = self.engine.error(self.connection, count)
            if error == WANT_WRITE and not self.blocked:
                self.blocked = True
                self.loop.remove_reader(self.descriptor)
                self.loop.add_writer(self.descriptor, self.flush)
            if error == WANT_WRITE:
                return
            self.close(ConnectionError(f"RSD_CTYPES_WRITE_{error}"))
            return
        unblocked = self.blocked and not self.is_closing()
        if unblocked:
            self.loop.remove_writer(self.descriptor)
            self.blocked = False
        if unblocked and not self.paused:
            self.start()
            self.loop.call_soon(self.read_ready)
        self.sent.set()

    async def drain(self):
        if self.pending:
            await self.sent.wait()
        if self.failure:
            raise self.failure
        if self.is_closing():
            raise ConnectionError("RSD_CTYPES_CLOSED")

    def close(self, error=None):
        if self.is_closing():
            return
        self.loop.remove_reader(self.descriptor)
        self.loop.remove_writer(self.descriptor)
        self.engine.free(self.connection)
        self.connection = None
        self.transport.close()
        self.pending.clear()
        self.sent.set()
        self.failure = error
        if error:
            self.reader.set_exception(error)
        else:
            self.reader.feed_eof()

    async def wait_closed(self):
        return

    def tls_info(self):
        return {"backend": "ctypes-openssl", "version": self.engine.version, "cipher": self.negotiated}
