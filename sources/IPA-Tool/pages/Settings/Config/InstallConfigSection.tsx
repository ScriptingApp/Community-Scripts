/**
 * File: pages/Settings/Config/InstallConfigSection.tsx
 *
 * 安装配置组件
 */

import { EmptyView, Picker, Toggle, ZStack, useState, useEffect } from "scripting";
import { ConfigSection } from "./ConfigSection";
import { ConfigItem } from "./ConfigItem";
import { AnimText } from "../../../components/AnimText";
import { plistServerOptions, AppConfig } from "../../../constants/AppConfig";
import { useStreamInstallEnabled } from "../../../hooks/useStreamInstallEnabled";
import { tr } from "../../../localization";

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
  const systemInstall = value.method === "loopback";
  const streamTitle = tr("流式安装");

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const update = (patch: Partial<InstallConfig>) => {
    const updatedValue = { ...value, ...patch };
    setValue(updatedValue);
    onChange(updatedValue);
  };

  return (
    <ConfigSection title={tr("安装配置")} glassInteractive={false}>
      <ConfigItem title={tr("安装方式")}>
        <Picker
          label={<EmptyView />}
          pickerStyle="menu"
          value={value.method}
          onChanged={(method: string) => update({ method })}
        >
          <AnimText tag="itms-services">{tr("OTA")}</AnimText>
          <AnimText tag="loopback">{tr("系统安装")}</AnimText>
        </Picker>
      </ConfigItem>
      <ZStack>
        <ConfigItem title={tr("Plist 服务")} showSeparator={false} hidden={systemInstall}>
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
        <ConfigItem title={streamTitle} showSeparator={false} hidden={!systemInstall}>
          <Toggle
            title={streamTitle}
            labelsHidden
            fixedSize={{ horizontal: true, vertical: false }}
            value={streamInstall}
            onChanged={enabled => { AppConfig.streamInstall = enabled }}
          />
        </ConfigItem>
      </ZStack>
    </ConfigSection>
  );
};
