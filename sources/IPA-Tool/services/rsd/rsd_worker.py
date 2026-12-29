from contextlib import asynccontextmanager
import json
import os
import threading
from functools import partial

from protocol.afc.client import AfcClient
from protocol.afc.operation import run_upload
from transport.worker.server import run


LOCAL_CLASSIC_LARGE_THRESHOLD = 4 * 1024 ** 3


@asynccontextmanager
async def open_afc(connect, *, classic):
    try:
        client = await connect()
    except (OSError, EOFError) as error:
        if not classic:
            raise
        raise ConnectionError("RSD_AFC_CLASSIC_UNAVAILABLE") from error
    try:
        yield client, connect
    finally:
        await client.close()


def operations_for(settings, routes):
    route = routes["afc"]
    classic = route["backend"] == "classic"

    async def upload(channel, connect, path, *, get_alternate):
        primary = partial(open_afc, partial(AfcClient.connect, connect, checkin=not classic), classic=classic)

        def alternate_client():
            alternate = get_alternate()
            return None if alternate is None else partial(AfcClient.connect, alternate)

        await run_upload(channel, primary, path, documents=settings["documents"], temporary=settings["temporary"],
                         get_alternate=alternate_client, transport="classic-afc" if classic else "rsd",
                         large_block_threshold=LOCAL_CLASSIC_LARGE_THRESHOLD if classic else None)

    return {route["service"]: upload}


if __name__ == "__main__":
    bootstrap = json.loads(os.environ["SCRIPTING_IPA_RSD"])
    threading.Thread(target=run, args=(bootstrap, operations_for), daemon=True).start()
