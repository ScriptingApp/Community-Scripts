/**
 * File: pages/Settings/Config/ResetConfigButton.tsx
 *
 * 重置配置按钮组件
 */

import { Section, Button, Group } from "scripting";
import type { ToastType } from "../../../components/Toast";
import { glassCardStyleProps } from "../../../components/GlassCardStyle";
import { AnimText } from "../../../components/AnimText"
import { tr } from "../../../localization"
import { showActionSheet } from "../../../localization/feedback"
import { rsdErrorMessage } from "../../../services/install/rsdSetup"
import { resetAppConfiguration } from "./resetAppConfiguration"

interface Props {
  title: string;
  showToast: (type: ToastType, message: string) => void;
  dismiss: () => void;
}

// 组件内部样式配置
const styles = {
  button: {
    padding: { horizontal: true } as const,
    buttonStyle: "plain" as const,
  },
  buttonText: {
    font: "body" as const,
    foregroundStyle: "systemRed" as const,
  },
};

const handleResetConfig = async (
  showToast: Props["showToast"],
  dismiss: () => void
) => {
  try {
    const selectedIndex = await showActionSheet({
      title: tr("是否重置应用"),
      message:
        tr("重置会清除本机账号、配置、设备配对、下载任务和图标缓存。已下载完成的安装包、版本历史及 iCloud 备份会保留。"),
      actions: [
        {
          label: tr("是"),
          destructive: true,
        },
      ],
    });

    if (selectedIndex !== 0) return;
    showToast("loading", tr("重置中"));

    await resetAppConfiguration();

    showToast("success", tr("重置成功"));

    setTimeout(dismiss, 1000);
  } catch (error) {
    showToast("error", rsdErrorMessage(error) ?? tr("重置失败 ❌"));
  }
};

export const ResetConfigButton = ({ title, showToast, dismiss }: Props) => {
  return (
    <Group {...glassCardStyleProps} listRowBackground={<></>} listRowSeparator="hidden">
      <Section padding={true}>
        <Button
          {...styles.button}
          action={() => handleResetConfig(showToast, dismiss)}
        >
          <AnimText {...styles.buttonText}>{title}</AnimText>
        </Button>
      </Section>
    </Group>
  );
};
