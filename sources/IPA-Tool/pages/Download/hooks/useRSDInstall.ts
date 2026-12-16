import { useEffect, useState } from "scripting";
import type { InstallProgress, RunRSDInstallation } from "../../../services/install";
import { tr } from "../../../localization"
import { displayInstallError } from "../../../localization/feedback"

export type RSDInstallRequest = {
  run: RunRSDInstallation;
  close: () => void;
};

export type RSDInstallState = {
  upload?: Extract<InstallProgress, { phase: "upload" }>;
  install?: Extract<InstallProgress, { phase: "install" }>;
  result?: { status: "complete" } | { status: "failed"; message: string };
};

export function useRSDInstall(request: RSDInstallRequest): RSDInstallState {
  const [state, setState] = useState<RSDInstallState>({});
  useEffect(() => {
    let mounted = true;
    void request.run(progress => {
      if (mounted) setState(current => ({ ...current, [progress.phase]: progress }));
    }).then(() => {
      if (!mounted) return;
      setState(current => ({ ...current, result: { status: "complete" } }));
    }).catch((error: unknown) => {
      if (!mounted) return;
      console.error(tr("RSD：安装未完成"), error);
      const message = displayInstallError(error);
      setState(current => ({ ...current, result: { status: "failed", message } }));
    });
    return () => {
      mounted = false;
      void request.close();
    };
  }, [request]);
  return state;
}
