// 下载任务相关类型定义

import type { DownloadTask } from "./DownloadTask";
import type { AbortSignal } from "scripting";
import type { TaskNotification } from "../TaskNotifications";

/**
 * 下载任务状态
 */
export type DownloadStatus =
  | "pending"
  | "downloading"
  | "installing"
  | "completed"
  | "cancelled"
  | "queued"
  | "failed"
  | "interrupted"
  | "paused"
  | "systemPaused"
  | "deleted"
  | "fetching";

/**
 *
 *  Progress
 */
export interface Progress {
  downloaded: number;
  total: number;
  percent: number;
}

/**
 * 下载进度回调函数类型
 * @param downloadedSize 已下载大小（单位：字节）
 * @param totalSize 总大小（单位：字节）
 * @param progress 下载进度（单位：%）
 */
export type DownloadProgressCallback = ({
  downloaded,
  total,
  percent,
}: Progress) => void;

/**
 * 下载失败错误类型
 */
export type DownloadFailedError = Error & {
  status: DownloadStatus | undefined;
};

export type DownloadTaskTransition =
  | { kind: "status"; status: DownloadStatus }
  | { kind: "paused"; status: "paused"; error: unknown }
  | { kind: "failed"; status: Exclude<DownloadStatus, "completed">; error: DownloadFailedError };
export type DownloadTaskNotification = TaskNotification<Progress, DownloadTaskTransition>;

/**
 * 下载任务最终完成回调函数类型（无论成功或失败）
 * @param status 最终状态
 */
export type DownloadTaskFinallyCallback = (
  status: DownloadStatus,
  task: DownloadTask
) => void;

/**
 * 下载开始前回调函数类型
 * @param status 当前状态
 */
export type DownloadTaskStartCallback = DownloadTaskFinallyCallback;

/**
 * 下载任务配置选项
 */
export interface DownloadTaskOptions {
  fileName?: string;
  /** 下载链接 */
  url: string;
  /** 文件名称 */
  name: string;
  /** 目标目录 */
  folder: string;
  /** 文件ID */
  id: string;
  /** 文件总大小 */
  totalSize?: number;
  /** 请求超时时间，单位秒；默认 10 秒 */
  timeout?: number;
}

export type DownloadWriter = {
  append: (chunk: Data) => Promise<void>;
  finish: (assertActive: () => void) => Promise<void>;
  abort: () => Promise<void>;
};

export type DownloadOutput = (path: string, signal: AbortSignal) => Promise<DownloadWriter & {
  url: string;
  totalSize: number;
  offset: number;
}>;

export type DownloadExecution = (run: {
  signal: AbortSignal;
  waitForResume: (connectionSignal: AbortSignal) => Promise<void>;
  isLocallyPaused: () => boolean;
  setExternalPause: (paused: boolean) => void;
  pauseOnError: (error: unknown) => void;
  progress: DownloadProgressCallback;
  commit: () => void;
}) => Promise<void | "cancelled">;
