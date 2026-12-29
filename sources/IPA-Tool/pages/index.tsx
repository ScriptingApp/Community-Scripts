/**
 * File: pages/index.tsx
 *
 * TabView 根组件 (iOS 18+ Tab API)
 * 管理搜索、已购、TestFlight、下载和账号页面的 Tab 导航
 */
import { AppEvents, TabView, Tab as TabItem, useEffect, useMemo, useState, type ScenePhase } from "scripting";

import SearchView from "./SearchNext";
import PurchasedAppsView from "./PurchasedApps";
import DownloadView from "./Download";
import SettingsView from "./Settings";
import TestFlightView from "./TestFlight";
import { createTestFlightCatalogPreload } from "./TestFlight/catalog/catalogPreload";
import { useTestFlightUpdateChecks, useTestFlightUpdateCount } from "./TestFlight/updates/useTestFlightUpdates";
import { createTestFlightListMotion } from "./TestFlight/catalog/testFlightListMotion";
import { useActiveDownloadCount } from "../hooks/useDownloadCount";
import { Tab, useTabs } from "../hooks/useTabs";
import { getAppLanguage, onLanguageChange, refreshSystemLanguage, tr } from "../localization";
import { useDevicePairingToast } from "../components/DevicePairing/useDevicePairingToast";

export default function TabViewApp() {
  const [language, setLanguage] = useState(getAppLanguage);
  useEffect(() => {
    const unsubscribe = onLanguageChange(setLanguage);
    const onPhase = (phase: ScenePhase) => {
      if (phase === "active") refreshSystemLanguage();
    };
    AppEvents.scenePhase.addListener(onPhase);
    return () => {
      unsubscribe();
      AppEvents.scenePhase.removeListener(onPhase);
    };
  }, []);

  const activeDownloadCount = useActiveDownloadCount();
  const refreshUpdates = useTestFlightUpdateChecks();
  const selection = useTabs();
  const [testFlightMotion] = useState(createTestFlightListMotion);
  const updateCount = useTestFlightUpdateCount(testFlightMotion);
  const [testFlightPreload] = useState(createTestFlightCatalogPreload);
  const testFlightPage = useMemo(() => <TestFlightView language={language} preload={testFlightPreload}
    motion={testFlightMotion} onRefreshUpdates={refreshUpdates} />,
  [language, testFlightPreload, testFlightMotion, refreshUpdates]);
  useEffect(() => { void testFlightPreload.warm().catch(() => undefined) }, [testFlightPreload]);
  useEffect(() => {
    const stopTestFlightScroll = (tab: number) => {
      if (tab !== Tab.TestFlight) testFlightMotion.onScrollPhaseChange("interacting", "idle");
    };
    selection.subscribe(stopTestFlightScroll);
    return () => selection.unsubscribe(stopTestFlightScroll);
  }, [selection, testFlightMotion]);
  const isMac = Device.isiOSAppOnMac;
  const usesTabSearch = !isMac && Number.parseInt(Device.systemVersion, 10) >= 26;
  const pairingToast = useDevicePairingToast();

  return (
    <TabView
      toast={pairingToast}
      selection={selection}
      tabBarMinimizeBehavior={usesTabSearch && Device.isiPhone ? "never" : "automatic"}
      tabViewStyle="sidebarAdaptable"
      tabViewSearchActivation={usesTabSearch ? "searchTabSelection" : undefined}
    >
      <TabItem
        title={tr("下载")}
        systemImage="arrow.down.circle"
        value={Tab.Download}
        badge={activeDownloadCount}
      >
        <DownloadView language={language} />
      </TabItem>

      <TabItem
        title={tr("已购")}
        systemImage="clock.arrow.circlepath"
        value={Tab.Purchased}
      >
        <PurchasedAppsView language={language} />
      </TabItem>

      <TabItem title="TestFlight" systemImage="airplane" value={Tab.TestFlight} badge={updateCount || undefined}>
        {testFlightPage}
      </TabItem>

      <TabItem title={tr("账号")} systemImage="person" value={Tab.Settings}>
        <SettingsView language={language} />
      </TabItem>

      <TabItem title={tr("搜索")} systemImage="magnifyingglass" value={Tab.Search} role={isMac ? undefined : "search"}>
        <SearchView language={language} usesTabSearch={usesTabSearch} usesDesktopSearch={isMac} />
      </TabItem>
    </TabView>
  );
}
