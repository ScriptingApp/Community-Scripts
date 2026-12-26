import { tr } from "../../localization"
import { AuthService } from "../appleStore/domains/AuthService"
import { StoreService } from "../appleStore/domains/StoreService"
import { APPLE_FAILURE_CODES, PurchaseError } from "../appleStore/runtime/errors"
import { storeAccountRevision } from "../appleStore/runtime/storeAccounts"

/** 购买免费 App，区分新购和已有授权，不取下载信息。 */
export const apiPurchaseApp = async (appId: string): Promise<"purchased" | "alreadyOwned"> => {
  const revision = storeAccountRevision()
  const { account } = await AuthService.login()
  const id = Number(appId)
  if (!/^[1-9]\d*$/.test(appId) || !Number.isSafeInteger(id)) throw new Error(tr("无法识别此 App 的商店 ID"))
  try {
    await StoreService.purchaseApp(id, undefined, account, revision)
  } catch (error) {
    if (error instanceof PurchaseError && error.failureType === APPLE_FAILURE_CODES.LICENSE_ALREADY_EXISTS) return "alreadyOwned"
    throw error
  }
  return "purchased"
}
