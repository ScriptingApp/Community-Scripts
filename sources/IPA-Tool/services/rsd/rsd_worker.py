import json
import os
import threading
from functools import partial

from protocol.afc.operation import run_upload
from transport.worker.server import run


def operations_for(settings):
    return {"com.apple.afc.shim.remote": partial(
        run_upload, documents=settings["documents"], temporary=settings["temporary"],
    )}


if __name__ == "__main__":
    bootstrap = json.loads(os.environ["SCRIPTING_IPA_RSD"])
    threading.Thread(target=run, args=(bootstrap, operations_for), daemon=True).start()
