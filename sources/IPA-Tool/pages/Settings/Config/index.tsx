/**
 * File: pages/Settings/Config/index.tsx
 *
 * 响应式配置组件
 * 显示和管理应用配置项
 */

import { NavigationStack, Rectangle, List, ZStack, useEffect, useState } from "scripting";
import { AppConfig } from "../../../constants/AppConfig"
import { DownloadConfigSection } from "./DownloadConfigSection";
import { NotificationConfigSection } from "./NotificationConfigSection";
import { InstallConfigSection } from "./InstallConfigSection";
import { ConfigSection } from "./ConfigSection";
import { DevicePairingCard, devicePairingCopy } from "../../../components/DevicePairing/DevicePairingCard";
import { AppearanceConfigSection } from "./AppearanceConfigSection";
import { ExperimentalConfigSection } from "./ExperimentalConfigSection";
import { ConfigurationSyncSection } from "./ConfigurationSyncSection";
import { LanguageConfigSection } from "./LanguageConfigSection";
import { CacheCleanupSection } from "./CacheCleanupSection";
import { ResetConfigButton } from "./ResetConfigButton";
import { useLoginToast } from "../../../hooks";
import { reloadPersistedAuth } from "../../../hooks/useAuth";
import { PageBackground } from "../../../components/PageBackground";
import { getAppLanguage, onLanguageChange, tr } from "../../../localization"

/**
 * 配置页面组件
 */
const ConfigView = ({ dismiss }: { dismiss: () => void }) => {
  const { toastConfig, showToast } = useLoginToast();
  const [language, setLanguage] = useState(getAppLanguage)
  useEffect(() => onLanguageChange(setLanguage), [])
  return (
    <NavigationStack>
      <ZStack frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        <PageBackground />
        <List
          toast={toastConfig}
          navigationTitle={tr("设置")}
          scrollContentBackground="hidden"
          listRowBackground={<Rectangle fill="clear" />}
          listStyle="plain"
          listSectionSpacing={5}
        >
          <ConfigurationSyncSection onRestored={reloadPersistedAuth} showToast={showToast} />
          <ConfigSection title={tr("设备配对")}>
            <DevicePairingCard showToast={showToast} presentation="settings" copy={devicePairingCopy()} />
          </ConfigSection>
          {/* 安装配置 */}
          <InstallConfigSection
            initialValue={AppConfig.install}
            onChange={value => (AppConfig.install = value)}
          />
          <LanguageConfigSection showToast={showToast} />
          <CacheCleanupSection language={language} showToast={showToast} />
          {/* 下载任务配置 */}
          <DownloadConfigSection
            initialValue={AppConfig.download}
            onChange={value => (AppConfig.download = value)}
          />
          {/* 通知配置 */}
          <NotificationConfigSection
            initialValue={AppConfig.notification}
            onChange={value => (AppConfig.notification = value)}
          />
          {/* 外观配置 */}
          <AppearanceConfigSection
            initialValue={AppConfig.appearance}
            onChange={value => (AppConfig.appearance = value)}
          />
          {/* 实验配置 */}
          <ExperimentalConfigSection
            initialValue={AppConfig.experimental}
            onChange={value => (AppConfig.experimental = value)}
          />
          {/* 底部重置按钮 */}
          <ResetConfigButton title={tr("重置应用")} showToast={showToast} dismiss={dismiss} />
        </List>
      </ZStack>
    </NavigationStack>
  );
};

export default ConfigView;
