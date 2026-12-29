import asyncio
from contextlib import AsyncExitStack, closing, contextmanager, suppress
import fcntl
import hashlib
import os
from pathlib import Path
import plistlib
import stat
from time import monotonic

from .archive import inspect_archive
from .client import STAGING, WRITE_HEADER


UPLOAD_ERRORS = (OSError, EOFError, RuntimeError, ValueError, plistlib.InvalidFileException, ExceptionGroup)
WRITERS = 4
BLOCK_SIZE = 4 * 1024 * 1024 - WRITE_HEADER
COMPACT_BLOCK_SIZE = 256 * 1024 - WRITE_HEADER
LARGE_UPLOAD_BLOCK_SIZE = 2 * 1024 * 1024 - WRITE_HEADER
ALTERNATE_CONNECT_SECONDS = 2
START_UPLOAD = 0x01
START_TF_UPLOAD = 0x04
COMPACT_UPLOAD_FLAG = 0x80


def error_code(error):
    while isinstance(error, ExceptionGroup):
        error = error.exceptions[0]
    code = str(error)
    if len(code) <= 80 and code.isascii() and code.replace("_", "").isalnum() and code.isupper():
        return code
    return type(error).__name__


@contextmanager
def reserve(directory, filename):
    key = hashlib.sha256(filename.encode()).hexdigest()
    path = Path(directory) / f"ipa-afc-{key}.lock"
    descriptor = os.open(path, os.O_RDONLY | os.O_CREAT | os.O_NOFOLLOW, 0o600)
    with os.fdopen(descriptor, "rb"):
        try:
            fcntl.flock(descriptor, fcntl.LOCK_EX | fcntl.LOCK_NB)
            info = os.fstat(descriptor)
            current = path.stat()
            if (info.st_dev, info.st_ino) != (current.st_dev, current.st_ino):
                raise ValueError("AFC_STAGING_BUSY")
        except (BlockingIOError, FileNotFoundError) as error:
            raise ValueError("AFC_STAGING_BUSY") from error
        try:
            yield
        finally:
            path.unlink(missing_ok=True)


def source_path(local, documents):
    requested = Path(local)
    source = requested.resolve()
    if (not requested.is_absolute() or requested.suffix.lower() != ".ipa" or source.suffix.lower() != ".ipa"
            or "\\" in requested.name or "\0" in local or not source.is_relative_to(Path(documents).resolve())
            or not source.is_file()):
        raise ValueError("AFC_INVALID_LOCAL_FILE")
    return source, requested.name


def file_stamp(info):
    return info.st_size, info.st_mtime_ns, info.st_ctime_ns


async def open_clients(connect, count, cleanup):
    async def open_client():
        client = await connect()
        cleanup.push_async_callback(client.close)
        return client

    async with asyncio.TaskGroup() as group:
        tasks = [group.create_task(open_client()) for _ in range(count)]
    return tuple(task.result() for task in tasks)


def archive_reader(chunks):
    blocks = map(memoryview, chunks)
    remaining = memoryview(b"")

    def fill(buffer):
        nonlocal remaining
        used = 0
        while used < len(buffer):
            if not remaining:
                remaining = next(blocks, None)
            if remaining is None:
                break
            size = min(len(remaining), len(buffer) - used)
            buffer[used:used + size] = remaining[:size]
            remaining = remaining[size:]
            used += size
        return used

    return fill


class AfcUpload:
    def __init__(self, connect, source, filename, connect_alternate=None, inspect_zip=False, *, compact=False,
                 large_block_threshold=None):
        self.connect = connect
        self.connect_alternate = connect_alternate
        self.source = source
        self.destination = STAGING + b"/" + filename.encode()
        self.staged = False
        self.inspect_zip = inspect_zip
        self.compact = compact
        self.large_block_threshold = large_block_threshold

    def block_size_for(self, total):
        if self.compact:
            return COMPACT_BLOCK_SIZE
        if self.large_block_threshold is not None and total >= self.large_block_threshold:
            return LARGE_UPLOAD_BLOCK_SIZE
        return BLOCK_SIZE

    async def write_range(self, source, client, handle, begin, end, block_size, progress):
        if begin == end:
            return
        chunk_size = min(block_size, end - begin)
        prefetch = not self.compact and end - begin > chunk_size
        pending = None

        try:
            if begin:
                await client.seek(handle, begin)
            packet, view = client.write_buffer(handle, chunk_size)
            if prefetch:
                spare_packet, spare_view = client.write_buffer(handle, chunk_size)
            loop = asyncio.get_running_loop()
            descriptor = source.fileno()
            for offset in range(begin, end, chunk_size):
                size = min(chunk_size, end - offset)
                if pending is None:
                    source.seek(offset)
                    actual = source.readinto(view[:size])
                else:
                    actual = await asyncio.shield(pending)
                    pending = None
                    packet, spare_packet = spare_packet, packet
                    view, spare_view = spare_view, view
                if actual != size:
                    raise ValueError("AFC_FILE_TRUNCATED")
                following = offset + size
                if prefetch and following < end:
                    target = spare_view[:min(chunk_size, end - following)]
                    pending = loop.run_in_executor(None, os.preadv, descriptor, (target,), following)
                await client.write_file(packet, size)
                progress(size)
        except BaseException:
            await client.close()
            if pending is not None:
                await asyncio.gather(pending, return_exceptions=True)
            raise

    async def alternate_clients(self, cleanup):
        if self.compact or self.connect_alternate is None:
            return (), None
        try:
            async with AsyncExitStack() as provisional, asyncio.timeout(ALTERNATE_CONNECT_SECONDS):
                clients = await open_clients(self.connect_alternate, 2, provisional)
                cleanup.push_async_callback(provisional.pop_all().aclose)
                return clients, None
        except UPLOAD_ERRORS as error:
            return (), error_code(error)

    async def run(self, progress):
        with open(self.source, "rb", buffering=0,
                  opener=lambda path, flags: os.open(path, flags | os.O_NOFOLLOW | os.O_NONBLOCK)) as source:
            info = os.fstat(source.fileno())
            if not stat.S_ISREG(info.st_mode) or not 0 <= info.st_size < 1 << 53:
                raise ValueError("AFC_INVALID_LOCAL_FILE")
            total = info.st_size
            started = monotonic()
            archive = await inspect_archive(source, total) if self.inspect_zip else None
            inspection = monotonic() - started if self.inspect_zip else None
            if not total:
                return 0, 0, None
            transferred, elapsed, metrics = await self.upload(source, archive.total if archive else total, progress,
                                                              archive, started)
            if self.inspect_zip and file_stamp(os.fstat(source.fileno())) != file_stamp(info):
                raise ValueError("AFC_INVALID_TF_ARCHIVE")
            fields = {} if inspection is None else {"inspectionSeconds": inspection}
            return transferred, elapsed, {"sourceBytes": total, **fields, **metrics}

    async def write_archive(self, source, archive, clients, handles, progress):
        count = len(clients)
        block_size = min(self.block_size_for(archive.total), (archive.total + count - 1) // count)
        buffers = [client.write_buffer(handle, block_size) for client, handle in zip(clients, handles, strict=True)]
        pending = [None] * count
        write_seconds = packing_seconds = 0

        async def write(index, offset, size):
            nonlocal write_seconds
            writing = monotonic()
            client = clients[index]
            if offset:
                await client.seek(handles[index], offset)
            await client.write_file(buffers[index][0], size)
            write_seconds += monotonic() - writing
            progress(size)

        with closing(archive.chunks(source)) as chunks:
            fill = archive_reader(chunks)
            async with asyncio.TaskGroup() as group:
                offset = index = 0
                while True:
                    if pending[index] is not None:
                        await pending[index]
                    reading = monotonic()
                    size = fill(buffers[index][1])
                    packing_seconds += monotonic() - reading
                    if not size:
                        break
                    pending[index] = group.create_task(write(index, offset, size))
                    offset += size
                    index = (index + 1) % count
        return {"packingSeconds": packing_seconds, "afcWriteSeconds": write_seconds}

    async def upload(self, source, total, progress, archive, prepared):
        writers = 1 if self.compact else WRITERS
        transferred = 0
        first_ack = elapsed = 0

        def acknowledged(size):
            nonlocal first_ack, transferred, elapsed
            now = monotonic()
            if not transferred:
                first_ack = now - prepared
            transferred += size
            elapsed = now - started
            if transferred < total:
                progress(transferred, total, elapsed)

        async with AsyncExitStack() as cleanup:
            async with asyncio.TaskGroup() as group:
                alternate = group.create_task(self.alternate_clients(cleanup))
                primary = await open_clients(self.connect, writers, cleanup)
                first = primary[0]
                await first.make_directory(STAGING)
                self.staged = True
                first_file = await first.open_file(self.destination, truncate=True)
            alternates, alternate_error = alternate.result()
            split = writers - len(alternates)
            for unused in primary[split:]:
                await unused.close()
            clients = primary[:split] + alternates
            async with asyncio.TaskGroup() as group:
                handles = [group.create_task(client.open_file(self.destination, truncate=False)) for client in clients[1:]]
            handles = (first_file, *(task.result() for task in handles))
            started = monotonic()
            metrics = {"mode": "raw" if archive is None else "lzfse",
                       "connections": len(clients), "alternateConnections": len(alternates)}
            if alternate_error:
                metrics["alternateError"] = alternate_error
            if archive is None:
                await self.write_ranges(source, clients, handles, total, acknowledged)
            else:
                metrics.update(await self.write_archive(source, archive, clients, handles, acknowledged))
            async with asyncio.TaskGroup() as group:
                for client, handle in zip(clients, handles, strict=True):
                    group.create_task(client.close_file(handle))
            if transferred != total or await first.file_size(self.destination) != total:
                raise ValueError("AFC_UPLOAD_SIZE_MISMATCH")
            return transferred, elapsed, {"firstAckSeconds": first_ack, **metrics}

    async def write_ranges(self, source, clients, handles, total, progress):
        count = len(clients)
        span, remainder = divmod(total, count)
        block_size = self.block_size_for(total)
        begin = 0
        async with asyncio.TaskGroup() as group:
            for index, (client, handle) in enumerate(zip(clients, handles, strict=True)):
                end = begin + span + (index < remainder)
                group.create_task(self.write_range(source, client, handle, begin, end, block_size, progress))
                begin = end

    async def remove(self, client):
        if not self.staged:
            return
        async with asyncio.timeout(5):
            await client.remove(self.destination)
            self.staged = False


async def remove_staging(upload, cleanup_client):
    try:
        await upload.remove(cleanup_client)
    except UPLOAD_ERRORS as error:
        return error_code(error)


async def serve_upload(channel, upload, cleanup_client, *, transport="rsd"):
    latest = None
    reported = None
    changed = asyncio.Event()

    def progress(transferred, total, elapsed):
        nonlocal latest
        latest = (transferred, total, elapsed)
        changed.set()

    async def report_progress():
        nonlocal reported
        reported = latest
        transferred, total, elapsed = reported
        await channel.event(transferred=transferred, total=total, elapsed=elapsed)

    async def report():
        while True:
            await changed.wait()
            changed.clear()
            await report_progress()
            await asyncio.sleep(0.125)

    sending = asyncio.create_task(upload.run(progress))
    command = asyncio.create_task(channel.command())
    reporting = asyncio.create_task(report())
    retain = False
    removed = False
    failure = None
    cleanup_error = None
    try:
        done, _ = await asyncio.wait((sending, command, reporting), return_when=asyncio.FIRST_COMPLETED)
        if reporting in done:
            reporting.result()
        reporting.cancel()
        await asyncio.gather(reporting, return_exceptions=True)
        uploaded = command not in done
        if uploaded:
            total, elapsed, metrics = sending.result()
            fields = {} if metrics is None else {"metrics": {**metrics, "transport": transport}}
            await channel.event(transferred=total, total=total, elapsed=elapsed, complete=True, **fields)
        request = await command
        if uploaded and request == b"\x03":
            retain = True
            await channel.event(retained=True)
            request = await channel.command()
        if request == b"\x02":
            retain = False
            removed = True
        elif request:
            raise ValueError("AFC_INVALID_UPLOAD_COMMAND")
    except UPLOAD_ERRORS as error:
        failure = error_code(error)
    finally:
        sending.cancel()
        command.cancel()
        reporting.cancel()
        await asyncio.gather(sending, command, reporting, return_exceptions=True)
        if not retain:
            cleanup_error = await remove_staging(upload, cleanup_client)
    if failure and latest != reported:
        await report_progress()
    if failure:
        await channel.event(error=failure, cleanupError=cleanup_error)
    elif removed:
        await channel.event(removed=True, cleanupError=cleanup_error)


async def run_upload(channel, open_primary, path, documents, temporary, *, get_alternate,
                     transport="rsd", large_block_threshold=None):
    try:
        local, filename = source_path(path, documents)
        with reserve(temporary, filename):
            async with AsyncExitStack() as cleanup:
                cleanup_client, connect = await cleanup.enter_async_context(open_primary())
                await channel.event(ready=True)
                command = await channel.command()
                if not command:
                    return
                mode = command[0] & ~COMPACT_UPLOAD_FLAG
                compact = bool(command[0] & COMPACT_UPLOAD_FLAG)
                if len(command) != 1 or mode not in (START_UPLOAD, START_TF_UPLOAD) or (compact and transport != "rsd"):
                    raise ValueError("AFC_INVALID_UPLOAD_COMMAND")
                upload = AfcUpload(connect, local, filename, get_alternate(), mode == START_TF_UPLOAD,
                                   compact=compact, large_block_threshold=large_block_threshold)
                await serve_upload(channel, upload, cleanup_client, transport=transport)
    except (*UPLOAD_ERRORS, KeyError, TypeError) as error:
        with suppress(OSError):
            await channel.event(error=error_code(error))
