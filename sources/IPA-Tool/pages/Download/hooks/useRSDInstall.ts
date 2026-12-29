import { useEffect, useState, type AbortSignal } from "scripting";
import type { InstallProgress, RunRSDInstallation } from "../../../services/install";
import { tr } from "../../../localization";
import { displayInstallError } from "../../../localization/feedback";

export type RSDInstallRequest = {
  run: RunRSDInstallation;
  close: () => void;
  signal: AbortSignal;
};

export type RSDInstallState = {
  upload?: Extract<InstallProgress, { phase: "upload" }>;
  install?: Extract<InstallProgress, { phase: "install" }>;
  result?: { status: "complete" } | { status: "failed"; message: string };
};

export const useRSDInstall = (request: RSDInstallRequest): RSDInstallState => {
  const [state, setState] = useState<RSDInstallState>({});
  useEffect(() => {
    let mounted = true;
    const isVisible = () => mounted && !request.signal.aborted;
    void request.run(event => {
      if (!isVisible()) return;
      switch (event.kind) {
        case "phase":
        case "progress":
          setState(current => ({ ...current, [event.value.phase]: event.value }));
          break;
        case "completed":
          setState(current => ({ ...current, result: { status: "complete" } }));
          break;
        case "failed": {
          console.error(tr("RSD：安装未完成"), event.error);
          const message = displayInstallError(event.error);
          setState(current => ({ ...current, result: { status: "failed", message } }));
          break;
        }
      }
    }).catch(() => {});
    return () => {
      mounted = false;
      void request.close();
    };
  }, [request]);
  return state;
};
