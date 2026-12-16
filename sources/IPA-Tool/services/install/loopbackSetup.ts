import { Script, type AbortSignal } from "scripting"
import { tr } from "../../localization"
import { showAlert } from "../../localization/feedback"
import {
  ensureLoopbackTunnel, preparePackageInstallation, readLoopbackStatus,
  type LoopbackState, type PackageInstallation, type RSDInstallCleanupError,
} from "../rsd"

const loopbackImportURL = "scripting://import_scripts?urls=%5B%22https%3A%2F%2Fgithub.com%2FScriptingApp%2Fscripts%2Ftree%2Fmain%2FLoopback%22%5D";
const loopbackPairingWaitMs = 120_000;
const ensureTunnelTimeoutMs = 180_000;
const pairingPollMs = 2_000;

const waitForLatePairing = async (deadline: number, signal: AbortSignal) => {
  while (true) {
    const state = await readLoopbackStatus(signal);
    signal.throwIfAborted();
    const delay = Math.min(pairingPollMs, deadline - Date.now());
    if (state?.status !== "not_paired" || delay <= 0) return state;

    await new Promise<void>(resolve => {
      const finish = () => {
        clearTimeout(timer);
        signal.removeEventListener("abort", finish);
        resolve();
      };
      const timer = setTimeout(finish, delay);
      signal.addEventListener("abort", finish);
    });
  }
}

export const prepareLoopbackInstall = async (
  localPath: string,
  signal: AbortSignal,
  onCleanupError: (failure: RSDInstallCleanupError) => void,
): Promise<PackageInstallation | "blocked" | undefined> => {
  let stage = "Loopback.status";
  let state: LoopbackState | null | undefined;
  let ensured: LoopbackState | null | undefined;
  let acquisitionError: unknown;
  const startedAt = Date.now();
  try {
    state = await readLoopbackStatus(signal);
    signal.throwIfAborted();
    if (state?.status === "not_paired" || state?.status === "paired" || state?.status === "tunnel_open") {
      stage = "Loopback.ensureTunnel";
      const ensureStartedAt = Date.now();
      ensured = await ensureLoopbackTunnel(signal, ensureTunnelTimeoutMs);
      signal.throwIfAborted();
      if (state.status === "not_paired" && ensured?.status === "not_paired" &&
          Date.now() - ensureStartedAt >= loopbackPairingWaitMs) {
        stage = "Loopback.status";
        const lateState = await waitForLatePairing(ensureStartedAt + ensureTunnelTimeoutMs, signal);
        if (lateState?.status === "paired" || lateState?.status === "tunnel_open") {
          state = lateState;
          ensured = undefined;
          stage = "Loopback.ensureTunnel";
          ensured = await ensureLoopbackTunnel(signal, ensureTunnelTimeoutMs);
        } else if (lateState?.status === "unsupported") {
          ensured = lateState;
        } else {
          console.warn(tr("RSD：配对等待结束，未继续本次安装"), lateState);
        }
        signal.throwIfAborted();
      }
      if (ensured?.status === "tunnel_open" && ensured.ready === true) {
        stage = "requestAccess";
        const granted = await Script.requestAccess(["localDevVPN"]);
        signal.throwIfAborted();
        if (!granted.includes("localDevVPN")) throw new Error(tr("未获得本地设备访问权限"));

        stage = "attachRSDTunnel";
        const operation = await preparePackageInstallation(localPath, signal, onCleanupError);
        if (operation) return operation;
      }
    }
  } catch (error) {
    acquisitionError = error;
  }
  signal.throwIfAborted();

  let message: string | undefined;
  let loopbackMissing = false;
  let network: Device.NetworkState | undefined;
  let diagnosisError: unknown;
  const status = ensured?.status || state?.status;
  const errorCode = (acquisitionError as { code?: unknown } | undefined)?.code;
  try {
    switch (errorCode === "SCRIPT_SESSION_SCRIPT_NOT_FOUND" ? errorCode : status) {
      case "unsupported":
        message = tr("当前版本不支持 RSD 安装，请使用tf最新版本Scripting 后重试。");
        break;
      case "SCRIPT_SESSION_SCRIPT_NOT_FOUND":
        loopbackMissing = true;
        break;
      case "not_paired":
        if (acquisitionError) console.warn(tr("RSD：Loopback 配对请求失败"), acquisitionError);
        return "blocked";
      case "paired":
      case "tunnel_closed":
      case "error":
        if (stage !== "Loopback.ensureTunnel" || (status === "error" && state?.status !== "paired")) break;
        network = await Device.getNetworkState();
        if (network.status === "satisfied" && network.interfaces.includes("wifi"))
          message = tr("当前已连接 Wi-Fi，但 Loopback 隧道尚未开启。请打开 Loopback 连接隧道后重试。");
        break;
    }
  } catch (error) {
    diagnosisError = error;
  }
  signal.throwIfAborted();
  if (loopbackMissing) {
    const confirmed = await Dialog.confirm({
      title: tr("未安装 Loopback"),
      message: tr("导入后请回到 IPA-Tool 重试。未配对时会直接打开 Loopback 配对页。"),
      confirmLabel: tr("安装 Loopback"),
      cancelLabel: tr("取消"),
    });
    if (confirmed) {
      signal.throwIfAborted();
      if (!(await Safari.openURL(loopbackImportURL))) console.warn(tr("RSD：无法打开 Loopback 安装链接"));
    }
    return "blocked";
  }
  if (message) {
    await showAlert({ message });
    return "blocked";
  }

  console.warn(tr("RSD：{0} 未取得隧道，回退 itms-services", stage), {
    ensureTunnel: ensured, status: state,
    network: network?.status, interfaces: network?.interfaces,
    elapsedMs: Date.now() - startedAt,
  }, acquisitionError, diagnosisError);
}
