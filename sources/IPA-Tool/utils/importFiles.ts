/**
 * IPA 文件导入 Hook
 * 用于从文件 App 或 iCloud Drive 导入 IPA 文件
 */

import { Path, Notification } from "scripting";
import { AppConfig } from "../constants/AppConfig";
import { tr } from "../localization"
import { displayError } from "../localization/feedback"

type TargetBaseDir =
  | "documentsDirectory"
  | "temporaryDirectory"
  | "appGroupDocumentsDirectory"
  | "iCloudDocumentsDirectory"
  | "scriptsDirectory";

export const importFiles = async (
  paths: string[],
  targetBaseDir: TargetBaseDir = "documentsDirectory",
  mode: "copyFile" | "rename" = "rename"
) => {
  try {
    // 过滤出 .ipa 文件
    const ipaPaths = paths.filter(p => p.endsWith(".ipa"));

    // 如果没有选择 IPA 文件，直接返回
    if (!ipaPaths.length) return;

    // 创建目标目录
    const targetDir = Path.join(
      FileManager[targetBaseDir],
      AppConfig.file.folder
    );
    await FileManager.createDirectory(targetDir, true);

    const targetPaths: string[] = [];
    // 移动所有 IPA 文件到目标目录
    for (const path of ipaPaths) {
      const targetPath = Path.join(targetDir, Path.basename(path));
      targetPaths.push(targetPath);
      await FileManager[mode](path, targetPath);
    }

    return targetPaths;
  } catch (err: unknown) {
    Notification.schedule({
      title: tr("IPA导入失败"),
      body: displayError(err, "无法导入 IPA，请检查文件后重试"),
    });
  }
};
