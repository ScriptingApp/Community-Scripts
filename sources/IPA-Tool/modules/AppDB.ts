import { Path } from "scripting"
import { ipaToolAppGroupPath } from "../utils/paths/appGroupPaths"
import { AppDatabaseFiles, AppResources } from "../constants/AppResources"

const DB_PATH = ipaToolAppGroupPath(AppDatabaseFiles.apps)
const TABLE_NAME = AppResources.appDatabase
let _dbPromise: Promise<SQLite.Database> | null = null

export type AppMetaRow = {
  name: string
  version: string
  bundle_id: string | null
  icon: string | null
  account_email: string | null
  tf_identity: string | null
}

export const getDB = (): Promise<SQLite.Database> => {
  if (!_dbPromise) {
    _dbPromise = Promise.try(async () => {
      const db = SQLite.open(DB_PATH, {
        foreignKeysEnabled: false,
        readonly: false,
        label: null,
        busyMode: "immediateError",
        journalMode: "default",
        maximumReaderCount: 3,
      })
      await db.execute("DROP TABLE IF EXISTS db_apps_testflight_materials")
      const schema = ["id", "name", "version", "bundle_id", "icon", "account_email", "tf_identity"]
      const columns = await db.fetchAll<{ name: string }>(`PRAGMA table_info(${TABLE_NAME})`)
      if (columns.length && columns.map(column => column.name).join(",") !== schema.join(","))
        await db.execute(`DROP TABLE ${TABLE_NAME}`)
      await db.execute(`CREATE TABLE IF NOT EXISTS ${TABLE_NAME} (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        version TEXT NOT NULL,
        bundle_id TEXT,
        icon TEXT,
        account_email TEXT,
        tf_identity TEXT
      )`)
      return db
    })
  }
  return _dbPromise
}

export const putMeta = async (
  id: string,
  name: string,
  version: string,
  bundleId: string,
  icon?: string | null,
  accountEmail?: string,
  tfIdentity?: string,
  fileUnchanged?: () => boolean
) => {
  const db = await getDB()
  if (fileUnchanged && !fileUnchanged()) return
  await db.execute(
    `INSERT INTO ${TABLE_NAME} (id, name, version, bundle_id, icon, account_email, tf_identity)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET name = excluded.name, version = excluded.version,
     bundle_id = excluded.bundle_id, icon = excluded.icon,
     account_email = COALESCE(excluded.account_email, account_email),
     tf_identity = COALESCE(excluded.tf_identity, tf_identity)`,
    [id, name, version, bundleId, icon ?? null, accountEmail ?? null, tfIdentity ?? null]
  )
}

/** 批量查询多个应用元数据，返回 id -> 元数据 的映射 */
export const getAllAppsByIds = async (ids: string[]): Promise<Record<string, AppMetaRow>> => {
  if (ids.length === 0) return {}
  const db: SQLite.Database = await getDB()
  const placeholders: string = ids.map(() => "?").join(",")
  const rows: (AppMetaRow & { id: string })[] = await db.fetchAll(
    `SELECT id, name, version, bundle_id, icon, account_email, tf_identity FROM ${TABLE_NAME} WHERE id IN (${placeholders})`,
    ids
  )
  const result: Record<string, AppMetaRow> = {}
  for (const row of rows) {
    result[row.id] = { name: row.name, version: row.version, bundle_id: row.bundle_id, icon: row.icon, account_email: row.account_email, tf_identity: row.tf_identity }
  }
  return result
}

/** 删除一行 */
export const remove = async (id: string) => {
  const db = await getDB()
  await db.execute(`DELETE FROM ${TABLE_NAME} WHERE id = ?`, [id])
}

/** 清理与 .ipa 文件不匹配的孤儿行，当前下载任务对应行不删 */
export const cleanupOrphanRows = async (folder: string, protectedIds: string[] = []) => {
  const db = await getDB()
  const protectedSet = new Set(protectedIds)
  const rows = await db.fetchAll<{ id: string }>(`SELECT id FROM ${TABLE_NAME}`)
  const dir = Path.join(FileManager.documentsDirectory, folder)
  for (const row of rows) {
    if (protectedSet.has(row.id)) continue
    const ipaPath = Path.join(dir, `${row.id}.ipa`)
    if (!FileManager.existsSync(ipaPath)) {
      await db.execute(`DELETE FROM ${TABLE_NAME} WHERE id = ?`, [row.id])
    }
  }
}
