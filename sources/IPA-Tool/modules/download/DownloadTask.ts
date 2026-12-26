import { AbortController, Path, fetch, type AbortSignal } from "scripting";
import { EventBus } from "../EventBus";
import { TaskNotifications } from "../TaskNotifications";

import type {
  DownloadTaskStartCallback,
  DownloadStatus,
  DownloadTaskNotification,
  DownloadTaskTransition,
  DownloadTaskFinallyCallback,
  DownloadTaskOptions,
  DownloadFailedError,
  DownloadExecution,
  DownloadOutput,
  DownloadWriter,
  Progress,
} from "./types";
import { tr } from "../../localization";

const DEFAULT_FETCH_TIMEOUT_SECONDS = 10;

const createAbortError = (message: DownloadStatus) => {
  const error = new Error(message);
  error.name = "AbortError";
  return error;
};

class DownloadAbortController extends AbortController {
  abort(
    status: Exclude<DownloadStatus, "downloading" | "pending" | "fetching">
  ) {
    super.abort(createAbortError(status));
  }
}

const getTotalSize = (
  resp: { headers: { get: (key: string) => string | null } },
  downloadedSize: number
) => {
  const rangeTotal = resp.headers.get("content-range")?.match(/\/(\d+)$/)?.[1];
  return rangeTotal
    ? Number(rangeTotal)
    : downloadedSize + Number(resp.headers.get("content-length") ?? 0);
};

const validateOutputResponse = (response: Awaited<ReturnType<typeof fetch>>, offset: number, total: number) => {
  if (!offset && response.status !== 200) throw new Error(tr("TestFlight 下载未返回完整资源"));
  if (!offset) return;
  const range = response.headers.get("content-range")?.match(/^bytes (\d+)-(\d+)\/(\d+)$/i);
  const encoding = response.headers.get("content-encoding");
  if (response.status !== 206 || !range || Number(range[1]) !== offset ||
      Number(range[2]) !== total - 1 || Number(range[3]) !== total ||
      (encoding && encoding.toLowerCase() !== "identity"))
    throw new Error(tr("TestFlight 断点响应不匹配，未续写本地文件"));
};

export class DownloadTask {
  static #rootDir = FileManager.documentsDirectory;

  private bus = new EventBus();
  private notifications = new TaskNotifications<Progress, DownloadTaskTransition>();
  #controller = new DownloadAbortController();
  #run?: Promise<void>;
  #output?: DownloadOutput;
  #execution?: DownloadExecution;
  #holdingSlot = false;
  #locallyPaused = false;
  #externallyPaused = false;
  #resumeWaiters = new Set<() => void>();
  #prepare?: () => Promise<void>;
  #removal?: Promise<void>;
  /** Set synchronously when authorization renames this task's final IPA. */
  publishedOutput = false;
  downloadedSize = 0;
  status: DownloadStatus = "pending";
  id: string;
  totalSize?: number;
  url: string;
  name: string;
  fileName?: string;
  folder: string;
  timeout: number;

  get occupiesSlot() {
    return this.#holdingSlot || this.status === "downloading" || this.status === "fetching";
  }

  private updateStatus(status: DownloadStatus) {
    this.status = status;
    this.notifications.publish({ kind: "status", status });
  }

  private syncTransferStatus = () => {
    const hasProgress = this.downloadedSize > 0;
    const status = this.#locallyPaused ? "paused" : hasProgress
      ? this.#externallyPaused ? "systemPaused" : "downloading"
      : "fetching";
    if (status !== this.status) this.updateStatus(status);
  };

  private resumeExecution = () => {
    if (!this.#locallyPaused) return this;
    this.#locallyPaused = false;
    this.syncTransferStatus();
    this.wakeResumeWaiters();
    return this;
  };

  private wakeResumeWaiters = () => {
    for (const resume of this.#resumeWaiters) resume();
    this.#resumeWaiters.clear();
  };

  private async runExecution(execution: DownloadExecution, signal: AbortSignal, assertActive: () => void) {
    this.downloadedSize = 0;
    this.#locallyPaused = false;
    this.#externallyPaused = false;
    const outcome = await execution({
      signal,
      isLocallyPaused: () => this.#locallyPaused,
      waitForResume: async connectionSignal => {
        assertActive();
        connectionSignal.throwIfAborted();
        while (this.#locallyPaused) {
          const resume = Promise.withResolvers<void>();
          const wake = () => resume.resolve();
          this.#resumeWaiters.add(wake);
          connectionSignal.addEventListener("abort", wake);
          try {
            await resume.promise;
          } finally {
            connectionSignal.removeEventListener("abort", wake);
            this.#resumeWaiters.delete(wake);
          }
          assertActive();
          connectionSignal.throwIfAborted();
        }
      },
      setExternalPause: paused => {
        if (signal.aborted || this.status === "installing") return;
        this.#externallyPaused = paused;
        this.syncTransferStatus();
      },
      pauseOnError: error => {
        assertActive();
        this.#locallyPaused = true;
        this.status = "paused";
        this.notifications.publish({ kind: "paused", status: "paused", error });
      },
      progress: progress => {
        assertActive();
        this.downloadedSize = progress.downloaded;
        this.notifications.progress(progress);
        if (progress.downloaded > 0 && this.status === "fetching") this.syncTransferStatus();
      },
      commit: () => {
        assertActive();
        this.updateStatus("installing");
      },
    });
    if (signal.aborted) return;
    this.status = outcome === "cancelled" ? "cancelled" : "completed";
  }

  /**
   * 初始化下载请求
   * @param options 下载任务配置选项
   */
  constructor(options: Omit<DownloadTaskOptions, "totalSize">);
  /**
   * 断点续传初始化下载请求
   * @param options 下载任务配置选项
   */
  constructor(
    options: Omit<DownloadTaskOptions, "totalSize"> &
      Required<Pick<DownloadTaskOptions, "totalSize">>
  );

  constructor(options: DownloadTaskOptions) {
    this.id = options.id;
    this.totalSize = options.totalSize;
    this.url = options.url;
    this.name = options.name;
    this.fileName = options.fileName;
    this.folder = options.folder;
    this.timeout = options.timeout ?? DEFAULT_FETCH_TIMEOUT_SECONDS;
  }

  /**
   * 下载逻辑
   * @returns 下载任务实例
   */
  start(isRun = true): this {
    if (!isRun || ((this.#output || this.#execution) && this.#removal)) return this;

    if (this.status === "systemPaused") return this;
    if (this.status === "paused" && this.#execution) return this.resumeExecution();

    if (this.status === "downloading" || (this.#execution && this.status === "fetching")) {
      this.cancel();
      return this;
    }
    if (this.#run) return this;

    this.publishedOutput = false;
    this.#controller = new DownloadAbortController();
    const signal = this.#controller.signal;
    const assertActive = () => {
      if (signal.aborted) throw createAbortError(this.status === "deleted" ? "deleted" : "cancelled");
    };
    let writer: DownloadWriter | undefined;
    let failure: DownloadFailedError | undefined;
    this.#run = Promise.try(async () => {
      this.bus.emit("downloadStart", this.status, this);
      this.#holdingSlot = !!this.#execution;
      this.updateStatus("fetching");

      if (this.#execution) return this.runExecution(this.#execution, signal, assertActive);

      if (this.#prepare) {
        await this.#prepare();
        assertActive();
      }
      const filePath = await this.#appFilePath();
      this.downloadedSize = this.#output ? 0 : await this.appSize();
      assertActive();
      const output = await this.#output?.(filePath, signal);
      writer = output;
      assertActive();
      if (output) {
        this.totalSize = output.totalSize;
        this.downloadedSize = output.offset;
        this.notifications.publish({
          kind: "progress",
          value: { downloaded: output.offset, total: output.totalSize, percent: output.offset / output.totalSize },
        });
      }
      if (output && output.offset === output.totalSize) {
        await output.finish(assertActive);
        assertActive();
        this.status = "completed";
        return;
      }

      const resp = await fetch(output?.url ?? this.url, {
        signal,
        timeout: this.timeout,
        headers: !output ? { Range: `bytes=${this.downloadedSize}-` } :
          output.offset ? { Range: `bytes=${output.offset}-`, "Accept-Encoding": "identity" } : undefined,
      });
      this.totalSize ??= getTotalSize(resp, this.downloadedSize);

      // 验证响应状态码
      if (!resp.ok) {
        throw new Error(tr("下载错误 HTTP {0}", resp.status));
      }
      if (output) validateOutputResponse(resp, output.offset, output.totalSize);

      // 验证 Range 请求成功
      if (!output && this.downloadedSize > 0 && resp.status !== 206) {
        throw new Error(tr("断点续传请求失败, 请删除下载文件后重新下载"));
      }
      const markDownloading = () => this.updateStatus("downloading");
      for await (const chunk of resp.dataStream) {
        assertActive();
        if (!chunk.size) continue;
        if (this.status !== "fetching" && this.status !== "downloading") {
          throw Object.assign({status: this.status ?? "failed"}, new Error(tr("下载失败")))
        }

        if (output && this.downloadedSize + chunk.size > output.totalSize)
          throw new Error(tr("TestFlight 下载长度超出预期"));
        if (writer) await writer.append(chunk);
        else await FileManager.appendData(filePath, chunk);
        assertActive();
        this.downloadedSize += chunk.size;
        this.notifications.progress({
          downloaded: this.downloadedSize,
          total: this.totalSize,
          percent: writer
            ? this.downloadedSize / this.totalSize
            : Number((this.downloadedSize / this.totalSize).toFixed(2)),
        });
        // 自定义写入器可能要先解密；先发布首块进度，再交接到进度环。
        if (this.status === "fetching") markDownloading();
      }

      assertActive();
      if (output && this.downloadedSize !== output.totalSize) throw new Error(tr("TestFlight 下载未完成"));
      await writer?.finish(assertActive);
      if (writer) assertActive();
      this.status = "completed";
    })
      .catch((err: DownloadFailedError) => {
        if (!signal.aborted && err.name !== "AbortError") {
          this.status = err.status ?? "failed";
          failure = err;
          console.log(tr("下载任务失败："), err.toString());
          return;
        }
        if (!signal.aborted) this.status = err.message.replaceAll("AbortError: ", "") as DownloadStatus;
        console.log(tr("下载任务取消："), err.toString());
      })
      .finally(async () => {
        await writer?.abort().catch(error => console.log(tr("清理下载写入器失败："), String(error)));
        this.#locallyPaused = false;
        this.wakeResumeWaiters();
        this.#holdingSlot = false;
        const status = this.status;
        if (failure && status !== "completed" && status !== "deleted") {
          this.notifications.publish({ kind: "failed", status, error: failure });
        } else {
          this.notifications.publish({ kind: "status", status });
        }
        await Promise.resolve();
        this.#run = undefined;
        this.bus.emit("downloadFinally", this.status, this);
      });

    return this;
  }

  withOutput(output: DownloadOutput): this {
    this.#output = output;
    return this;
  }

  withExecution(execution: DownloadExecution): this {
    this.#execution = execution;
    return this;
  }

  withPreparation(prepare: () => Promise<void>): this {
    this.#prepare = prepare;
    return this;
  }

  /**
   * 取消下载任务
   */
  cancel(): void {
    if (this.#execution && this.status === "downloading") {
      this.#locallyPaused = true;
      this.updateStatus("paused");
      return;
    }
    // Rename is the completion commit point; a normal pause cannot undo publication.
    // remove() intentionally remains able to abort and clean an already published output.
    if (this.#output && this.publishedOutput) return;
    if (!["fetching", "downloading"].includes(this.status)) return;
    this.status = "cancelled";
    this.#controller.abort("cancelled");
    console.log(tr("取消下载任务"), this.name);
  }

  /**
   * 删除下载任务
   */
  remove(options: { emitRemove?: boolean; keepFile?: boolean } = {}): Promise<void> {
    if (this.status === "deleted" || this.#removal) return this.#removal ?? Promise.resolve();
    this.status = "deleted";
    this.#controller.abort("deleted");
    this.wakeResumeWaiters();
    const release = async () => {
      if (options.keepFile || this.#execution) return;
      const filePath = await this.#appFilePath();
      if (FileManager.existsSync(filePath)) await FileManager.remove(filePath);
    };
    this.#removal = (this.#run ?? Promise.resolve()).then(release).finally(() => {
      this.bus.emit("downloadDispose", this);
      if (options.emitRemove !== false)
        this.bus.emit("downloadRemove", "deleted");
      this.dispose();
      console.log(tr("删除下载任务"), this.name);
    });
    // Fire-and-forget callers still get a handled rejection; awaiters retain the failure.
    void this.#removal.catch(error => console.log(tr("删除下载任务失败："), String(error)));
    return this.#removal;
  }

  /**
   * 清理任务资源（清空所有事件监听器）
   * 通常在任务从管理器中移除时调用
   */
  dispose(): void {
    this.notifications.clear();
    this.bus.clear();
  }

  /**
   * 获取应用安装包文件路径
   * @returns 应用安装包存件路径
   */
  async #appFilePath(): Promise<string> {
    const dir = Path.join(DownloadTask.#rootDir, this.folder);
    await FileManager.createDirectory(dir, true);

    return DownloadTask.filePath({ ...this });
  }

  /**
   * 同步构造文件路径（供外部检查文件存在性使用）
   */
  static filePath({
    folder,
    id,
    name,
    fileName,
  }: {
    folder: string;
    id: string;
    name: string;
    fileName?: string;
  }) {
    return Path.join(this.#rootDir, folder, fileName ?? `${id}-${name}`);
  }

  /**
   * 获取应用安装包大小
   * @returns 应用安装包大小（单位：字节）
   */
  async appSize(): Promise<number> {
    try {
      const stat = await FileManager.stat(await this.#appFilePath());
      return stat.size;
    } catch {
      return 0;
    }
  }

  /**
   * 注册下载删除hook
   * @param cb 下载删除回调函数
   * @returns 返回当前实例，支持链式调用
   */
  onRemove(cb: (status: "deleted") => void): this {
    this.bus.on("downloadRemove", cb);
    return this;
  }

  /**
   * 移除下载删除hook
   * @param cb 下载删除回调函数
   * @returns 返回当前实例，支持链式调用
   */
  offRemove(cb: (status: "deleted") => void): this {
    this.bus.off("downloadRemove", cb);
    return this;
  }

  /**
   * 下载执行前的hook
   * @param cb 下载开始前回调函数
   * @returns 返回当前实例，支持链式调用
   */
  onStart(cb: DownloadTaskStartCallback): this {
    this.bus.on("downloadStart", cb);
    return this;
  }

  /**
   * 移除下载执行前的hook
   * @param cb 下载开始前回调函数
   * @returns 返回当前实例，支持链式调用
   */
  offStart(cb: DownloadTaskStartCallback): this {
    this.bus.off("downloadStart", cb);
    return this;
  }

  onNotification(listener: (event: DownloadTaskNotification) => void): this {
    this.notifications.subscribe(listener);
    return this;
  }

  /**
   * 注册下载任务完成（无论成功或失败）hook
   * @param cb 下载（完成）回调函数
   * @returns 返回当前实例，支持链式调用
   */
  onFinally(cb: DownloadTaskFinallyCallback): this {
    this.bus.on("downloadFinally", cb);
    return this;
  }

  /**
   * 移除下载任务完成（无论成功或失败）hook
   * @param cb 下载（完成）回调函数
   * @returns 返回当前实例，支持链式调用
   */
  offFinally(cb: DownloadTaskFinallyCallback): this {
    this.bus.off("downloadFinally", cb);
    return this;
  }

  /** 监听任务内部释放。该事件属于下载库生命周期，remove 时永远触发，不受 emitRemove 控制。 */
  onDispose(cb: (task: this) => void): this {
    this.bus.on("downloadDispose", cb);
    return this;
  }

  /** 移除任务内部释放监听。 */
  offDispose(cb: (task: this) => void): this {
    this.bus.off("downloadDispose", cb);
    return this;
  }
}
