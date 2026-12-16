import { Button, Text, VStack, Widget } from "scripting"
import AppCardLayout from "../../../components/AppCardLayout"
import AppCardGlass, { appCardGlassOutline } from "../../../components/AppCardGlass"
import { AppConfig } from "../../../constants/AppConfig"
import { useCachedAppIcon } from "../../../hooks/useCachedAppIcon"
import type { TestFlightApp } from "../../../services/api/testFlight"
import { testFlightCardSecondaryText } from "./cardStyles"
import TestFlightInstallButton, { testFlightInstallLabels } from "./TestFlightInstallButton"
import { tr } from "../../../localization"
import type { InstalledTestFlightApp } from "../../../services/api/testFlightUpdates"

function TestFlightOpenButton({ bundleId, title }: { bundleId: string; title: string }) {
  const canOpen = typeof Widget?.openApp === "function" && !Device.isiOSAppOnMac
  return (
    <Button action={() => Widget.openApp(bundleId)} disabled={!canOpen} buttonStyle="borderless">
      <Text font="subheadline" fontWeight="semibold" foregroundStyle="systemBlue" lineLimit={1}
        frame={{ minWidth: 44, minHeight: 44 }} contentShape="rect">{title}</Text>
    </Button>
  )
}

export function InstalledTestFlightAppCard({ app, openTitle }: { app: InstalledTestFlightApp; openTitle: string }) {
  const { bundleId, name, version, build } = app
  return (
    <AppCardLayout compact name={name ?? bundleId} titleLineLimit={1} icon={{ systemName: "app.dashed" }}
      accentBackground={<AppCardGlass />} outline={appCardGlassOutline}
      details={<Text font="footnote" foregroundStyle={testFlightCardSecondaryText} lineLimit={1}>{`${version} (${build})`}</Text>}
      download={<TestFlightOpenButton bundleId={bundleId} title={openTitle} />}
    />
  )
}

export default function TestFlightAppCard({
  account, app, onOpenHistory, update, installedAccount, installedAccountValueFormat, downloadAccounts, iphoneDownloadAccounts,
  openInstalled, preferStream,
}: {
  account: string; app: TestFlightApp; onOpenHistory: () => void; update?: boolean
  installedAccount?: string | null; downloadAccounts?: string[]; iphoneDownloadAccounts?: string[]
  installedAccountValueFormat?: string
  openInstalled?: { bundleId: string; title: string }
  preferStream?: boolean
}) {
  const icon = useCachedAppIcon(app.icon)
  const latest = app.latest
  const version = latest?.version && latest.number
    ? `${latest.version} (${latest.number})`
    : latest?.version || latest?.number
  const expiration = Date.parse(app.buildExpiration ?? latest?.expiration ?? "")
  const days = Math.ceil((expiration - Date.now()) / 86_400_000)
  const metadata = [version, days > 0 ? tr("{0} 天", days) : undefined].filter(Boolean).join(" · ")
  const accessibilityValue = installedAccount && installedAccountValueFormat
    ? installedAccountValueFormat.replace(/\{([01])\}/g, (_, index) => index === "0" ? metadata : installedAccount)
    : metadata || undefined
  const artwork = icon.image ? { image: icon.image } : app.icon ? { imageUrl: app.icon } : null
  const metadataLine = metadata ? <Text font="footnote" foregroundStyle={testFlightCardSecondaryText} lineLimit={1}>{metadata}</Text> : null

  return (
      <AppCardLayout
        compact
        name={app.name}
        titleLineLimit={1}
        icon={artwork}
        accentBackground={<AppCardGlass accent={AppConfig.appearance.appIconAccent ? icon.background : undefined} />}
        outline={appCardGlassOutline}
        rowLink={{
          action: onOpenHistory,
          accessibilityLabel: tr("{0} 的构建历史", app.name),
          accessibilityValue,
        }}
        details={installedAccount ? (
          <VStack alignment="leading" spacing={3}>
            {metadataLine}
            <Text font="caption" foregroundStyle={testFlightCardSecondaryText} lineLimit={1} truncationMode="middle">{installedAccount}</Text>
          </VStack>
        ) : metadataLine}
        download={openInstalled ? <TestFlightOpenButton {...openInstalled} /> :
          <TestFlightInstallButton account={account} app={app} build={latest} installedAccount={installedAccount} preferStream={preferStream}
            labels={testFlightInstallLabels(app.name, latest, update)}
            updateTitle={update ? tr("更新") : undefined} downloadAccounts={downloadAccounts} iphoneDownloadAccounts={iphoneDownloadAccounts} />}
      />
  )
}
