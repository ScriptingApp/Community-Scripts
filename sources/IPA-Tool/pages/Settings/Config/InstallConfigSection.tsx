/**
 * File: pages/Settings/Config/InstallConfigSection.tsx
 *
 * 安装配置组件
 */

import { EmptyView, Picker, Toggle, useState, useEffect } from "scripting";
import { ConfigSection } from "./ConfigSection";
import { ConfigItem } from "./ConfigItem";
import { AnimText } from "../../../components/AnimText";
import { plistServerOptions, AppConfig } from "../../../constants/AppConfig";
import { useStreamInstallEnabled } from "../../../hooks/useStreamInstallEnabled";
import { tr } from "../../../localization"

type InstallConfig = typeof AppConfig.install;

interface InstallConfigSectionProps {
  initialValue: InstallConfig;
  onChange: (value: InstallConfig) => void;
}

/**
 * 安装配置组件
 */
export const InstallConfigSection = ({
  initialValue,
  onChange,
}: InstallConfigSectionProps) => {
  const [value, setValue] = useState(initialValue);
  const streamInstall = useStreamInstallEnabled();

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const update = (patch: Partial<InstallConfig>) => {
    const updatedValue = { ...value, ...patch };
    setValue(updatedValue);
    onChange(updatedValue);
  };

  return (
    <ConfigSection title={tr("安装配置")}>
      <ConfigItem
        title={tr("流式安装")}
        description={tr("回环可用时边下载边安装。关闭后只下载 IPA，不影响下载完成后的安装方式。")}
      >
        <Toggle frame={{ width: 50 }} title="" accessibilityLabel={tr("流式安装")}
          value={streamInstall} onChanged={enabled => { AppConfig.streamInstall = enabled }} />
      </ConfigItem>
      <ConfigItem
        title={tr("安装方式")}
        description={tr("系统安装会尝试开启或复用 Loopback 隧道。必要条件缺失时提示，其他连接失败会回退到 itms-services。")}
      >
        <Picker
          label={<EmptyView />}
          pickerStyle="menu"
          value={value.method}
          onChanged={(method: string) => update({ method })}
        >
          <AnimText tag="itms-services">{tr("itms-services（默认）")}</AnimText>
          <AnimText tag="loopback">{tr("系统安装（Loopback）")}</AnimText>
        </Picker>
      </ConfigItem>
      <ConfigItem
        title={tr("Plist 服务")}
        description={tr("用于 itms-services 安装，也用于系统安装回退时生成安装描述文件")}
        showSeparator={false}
      >
        <Picker
          label={<EmptyView />}
          pickerStyle="menu"
          value={value.plistServer}
          onChanged={(plistServer: string) => update({ plistServer })}
        >
          {plistServerOptions.map(option => (
            <AnimText key={option.url} tag={option.url}>
              {option.title === "Scripting" ? option.title : tr(option.title)}
            </AnimText>
          ))}
        </Picker>
      </ConfigItem>
    </ConfigSection>
  );
};
