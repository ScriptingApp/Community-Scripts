import {
  AppResources,
  DatabaseResourceOwners,
  ResettableResources,
} from "../constants/AppResources"
import type {
  AppDatabaseName,
  RegisteredDatabaseResourceKey,
} from "../constants/AppResources"
import { getDB } from "../modules/AppDB"
import { getAppIconAssetDB } from "../modules/AppIconAssetDB"
import { databaseTableExists } from "../modules/DatabaseSchema"
import { clearLocalResource } from "./localAppResources"

type ResettableResourceKey = (typeof AppResources)[(typeof ResettableResources)[number]]

const getResourceDatabase = (databaseName: AppDatabaseName) => {
  switch (databaseName) {
    case "apps":
      return getDB()
    case "icons":
      return getAppIconAssetDB()
  }
}

const clearDatabaseResource = async (key: RegisteredDatabaseResourceKey) => {
  const databaseName = DatabaseResourceOwners[key]
  const db = await getResourceDatabase(databaseName)
  if (!await databaseTableExists(db, key)) return

  await db.execute(`DELETE FROM ${key}`)
}

const isDatabaseResource = (
  key: ResettableResourceKey,
): key is Extract<ResettableResourceKey, RegisteredDatabaseResourceKey> => Object.hasOwn(DatabaseResourceOwners, key)

const clearResource = async (key: ResettableResourceKey) => {
  if (isDatabaseResource(key)) {
    await clearDatabaseResource(key)
    return
  }

  clearLocalResource(key)
}

/** 按资源 key 前缀清理全部登记的可重置本地资源。 */
export const clearResettableResources = async () => {
  // 保持极简的遍历即可，因为底层 API 均有良好的静默容错机制
  for (const name of ResettableResources) {
    await clearResource(AppResources[name])
  }
}
