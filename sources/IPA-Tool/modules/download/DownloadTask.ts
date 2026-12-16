import { AbortController, Path, fetch } from "scripting";
import { EventBus } from "../EventBus";

import type {
  DownloadTaskStartCallback,
  DownloadStatus,
  DownloadProgressCallback,
  DownloadTaskEndCallback,
  DownloadTaskFailedCallback,
  DownloadTaskFinallyCallback,
  DownloadTaskOptions,
  DownloadFailedError,
  DownloadExecution,
  DownloadOutput,
  DownloadWriter,
} from "./types";
import { tr } from "../../localization"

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
  if (!offset) {
    if (response.status !== 200) throw new Error(tr("TestFlight 下载未返回完整资源"));
    return;
  }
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
  #controller = new DownloadAbortController();
  #run?: Promise<void>;
  #output?: DownloadOutput;
  #execution?: DownloadExecution;
  #holdingSlot = false;
  #resume?: () => void;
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

    if (this.status === "paused" && this.#execution) {
      this.status = "downloading";
      this.#resume?.();
      this.bus.emit("downloadStatusChange", this.status);
      return this;
    }

    if (this.status === "downloading") {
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
    this.#run = Promise.try(async () => {
      this.bus.emit("downloadStart", this.status, this);
      this.#holdingSlot = !!this.#execution;
      this.status = "fetching";
      this.bus.emit("downloadStatusChange", "fetching");

      if (this.#execution) {
        const outcome = await this.#execution({
          signal,
          waitForResume: async connectionSignal => {
            assertActive();
            connectionSignal.throwIfAborted();
            while (this.status === "paused") {
              const resume = Promise.withResolvers<void>();
              this.#resume = resume.resolve;
              const abortPause = () => resume.resolve();
              connectionSignal.addEventListener("abort", abortPause);
              try {
                await resume.promise;
              } finally {
                connectionSignal.removeEventListener("abort", abortPause);
                this.#resume = undefined;
              }
              assertActive();
              connectionSignal.throwIfAborted();
            }
          },
          progress: progress => {
            assertActive();
            this.bus.emit("downloadProgress", progress);
            if (progress.downloaded > 0 && this.status === "fetching") {
              this.status = "downloading";
              this.bus.emit("downloadStatusChange", this.status);
            }
          },
          commit: () => {
            assertActive();
            this.status = "installing";
            this.bus.emit("downloadStatusChange", this.status);
          },
        });
        if (!signal.aborted) {
          this.status = outcome === "cancelled" ? "cancelled" : "completed";
          if (outcome === "cancelled") this.bus.emit("downloadCancel", this.status);
        }
        return;
      }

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
        this.bus.emit("downloadProgress", {
          downloaded: output.offset, total: output.totalSize, percent: output.offset / output.totalSize,
        });
        if (output.offset === output.totalSize) {
          await output.finish(assertActive);
          assertActive();
          this.status = "completed";
          return;
        }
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
      const markDownloading = () => {
        this.status = "downloading";
        this.bus.emit("downloadStatusChange", "downloading");
      };
      for await (const chunk of resp.dataStream) {
        assertActive();
        if (!chunk.size) continue;
        if (!writer && this.status === "fetching") markDownloading();

        if (this.status !== "fetching" && this.status !== "downloading") {
          throw Object.assign({status: this.status ?? "failed"}, new Error(tr("下载失败")))
        }

        if (output && this.downloadedSize + chunk.size > output.totalSize)
          throw new Error(tr("TestFlight 下载长度超出预期"));
        if (writer) await writer.append(chunk);
        else await FileManager.appendData(filePath, chunk);
        assertActive();
        this.downloadedSize += chunk.size;
        this.bus.emit("downloadProgress", {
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
      .then(() => {
        if (this.status === "completed") this.bus.emit("downloadEnd", this.status);
      })
      .catch((err: DownloadFailedError) => {
        if (signal.aborted || err.name === "AbortError") {
          if (!signal.aborted)
            this.status = err.message.replaceAll("AbortError: ","") as DownloadStatus;
          this.bus.emit("downloadCancel", this.status);
          console.log(tr("下载任务取消："), err.toString());
        } else {
          this.status = err.status ?? "failed";
          this.bus.emit("downloadFailed", this.status, err);
          console.log(tr("下载任务失败："), err.toString());
        }
      })
      .finally(async () => {
        await writer?.abort().catch(error => console.log(tr("清理下载写入器失败："), String(error)));
        this.#resume?.();
        this.#holdingSlot = false;
        this.#run = undefined;
        this.bus.emit("downloadFinally", this.status, this);
        this.bus.emit("downloadStatusChange", this.status);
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
    if (this.#execution) {
      if (this.status !== "downloading") return;
      this.status = "paused";
      this.bus.emit("downloadStatusChange", this.status);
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
    this.#resume?.();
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
   * 注册下载取消hook
   * @param cb 下载取消回调函数
   * @returns 返回当前实例，支持链式调用
   */
  onCancel(cb: (status: "pending") => void): this {
    this.bus.on("downloadCancel", cb);
    return this;
  }

  /**
   * 移除下载取消hook
   * @param cb 下载取消回调函数
   * @returns 返回当前实例，支持链式调用
   */
  offCancel(cb: (status: "pending") => void): this {
    this.bus.off("downloadCancel", cb);
    return this;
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

  /**
   * 注册下载进度hook
   * @param cb 下载进度回调函数
   * @returns 返回当前实例，支持链式调用
   */
  onProgress(cb: DownloadProgressCallback): this {
    this.bus.on("downloadProgress", cb);
    return this;
  }

  /**
   * 移除下载进度hook
   * @param cb 下载进度回调函数
   * @returns 返回当前实例，支持链式调用
   */
  offProgress(cb: DownloadProgressCallback): this {
    this.bus.off("downloadProgress", cb);
    return this;
  }

  /**
   * 注册下载任务完成hook
   * @param cb 下载（成功）回调函数
   * @returns 返回当前实例，支持链式调用
   */
  onEnd(cb: DownloadTaskEndCallback): this {
    this.bus.on("downloadEnd", cb);
    return this;
  }

  /**
   * 移除下载任务完成hook
   * @param cb 下载（成功）回调函数
   * @returns 返回当前实例，支持链式调用
   */
  offEnd(cb: DownloadTaskEndCallback): this {
    this.bus.off("downloadEnd", cb);
    return this;
  }

  /**
   * 注册下载任务失败hook
   * @param cb 下载（失败）回调函数
   * @returns 返回当前实例，支持链式调用
   */
  onFailed(cb: DownloadTaskFailedCallback): this {
    this.bus.on("downloadFailed", cb);
    return this;
  }

  /**
   * 移除下载任务失败hook
   * @param cb 下载（失败）回调函数
   * @returns 返回当前实例，支持链式调用
   */
  offFailed(cb: DownloadTaskFailedCallback): this {
    this.bus.off("downloadFailed", cb);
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

  /**
   * 监听任务状态变化
   * @param cb 任务状态变化回调函数
   * @returns 返回当前实例，支持链式调用
   */
  onStatusChange(cb: (status: DownloadStatus) => void): this {
    this.bus.on("downloadStatusChange", cb);
    return this;
  }

  /**
   * 移除任务状态变化hook
   * @param cb 任务状态变化回调函数
   * @returns 返回当前实例，支持链式调用
   */
  offStatusChange(cb: (status: DownloadStatus) => void): this {
    this.bus.off("downloadStatusChange", cb);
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
