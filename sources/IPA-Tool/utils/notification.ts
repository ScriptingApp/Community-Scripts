/**
 * File: utils/notification.ts
 *
 * 通知工具函数
 * 依据配置发送下载和服务通知
 */

import { AppConfig } from "../constants/AppConfig";
import { tr } from "../localization"
import { scheduleAppNotification } from "./scheduleAppNotification";

type NotificationType = "downloadSuccess" | "downloadFailed" | "serverNotification";

/**
 * 使用通知类型发送通知（有配置检查）
 * @param type 通知类型（downloadSuccess 下载成功 / downloadFailed 下载失败 / serverNotification 服务通知）
 * @param body 通知内容
 * @returns Promise<boolean> 是否发送成功
 */
export const sendNotification = async (
  type: NotificationType,
  body: string
): Promise<boolean> => {
  switch (type) {
    case "downloadSuccess":
      return (
        AppConfig.notification.downloadSuccess &&
        scheduleAppNotification({ title: tr("下载完成"), body })
      );
    case "downloadFailed":
      return (
        AppConfig.notification.downloadFailed &&
        scheduleAppNotification({ title: tr("下载失败"), body })
      );
    case "serverNotification":
      return (
        AppConfig.notification.serverNotification &&
        scheduleAppNotification({ title: tr("服务通知"), body })
      );
  }
};
