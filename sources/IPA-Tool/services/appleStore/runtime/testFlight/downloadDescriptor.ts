import type { AbortSignal } from "scripting"
import { AppConfig } from "../../../../constants/AppConfig"
import { countryCodeToStoreId } from "../../../../utils/countries"
import { readTestFlightPreferences } from "../../../../utils/testFlightPreferences"
import { generateKBSync } from "../../../../web-sap-signer"
import type { TestFlightEnvironment } from "../../../../types/TestFlightEnvironment"
import { awaitWithAbort } from "./awaitWithAbort"
import { getDownloadDeviceIdentifier, legacyDownloadHeaders, readDownloadGuid, testFlightProfile } from "./device"
import { parseDownload } from "./models"
import { appPath, segment, type PageRequest, type Session } from "./protocol"
import { TestFlightUnavailableResponse } from "./response"
import { cancelledDownload, readSessionPage, submitSessionPage } from "./sessionRequests"
import { requireSession } from "./sessions"

export const requestDownloadDescriptor = async (session: Session, appId: string, buildId: string,
  environment: TestFlightEnvironment, signal?: AbortSignal) => {
  const path = `${appPath(session, appId)}/builds/${segment(buildId)}/install`
  const udid = getDownloadDeviceIdentifier()
  const guid = readDownloadGuid()
  const kbSync = await awaitWithAbort(generateKBSync(guid, session.dsId, {
    useCache: AppConfig.experimental.sapSignCache,
  }), signal, cancelledDownload)
  const { fallbackRegion } = readTestFlightPreferences()
  const downloadRequest = (storefrontId: string): PageRequest => ({
    method: "POST",
    headers: legacyDownloadHeaders(environment),
    body: JSON.stringify({
      kbSync, udid, deviceGuid: guid, deviceName: testFlightProfile.deviceName,
      storefrontId, isFromAutoUpdate: false,
    }),
    signal,
  })
  const firstStorefront = session.storeFrontIdentifier
  const { data } = await readSessionPage(session, path, downloadRequest(firstStorefront)).catch((error: unknown) => {
    if (!(error instanceof TestFlightUnavailableResponse) || !fallbackRegion) throw error
    const storeId = countryCodeToStoreId(fallbackRegion)
    if (!storeId) throw error
    const storefront = firstStorefront.replace(/^\d+/, storeId)
    if (storefront === firstStorefront) throw error
    signal?.throwIfAborted()
    return submitSessionPage(requireSession(session.account, session.generation), path, downloadRequest(storefront))
  })
  return parseDownload(data, guid, environment)
}
