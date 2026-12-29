import { AppResources } from "../constants/AppResources"
import { getDB } from "./AppDB"

export type DownloadMaterials = {
  sinf: string
  metadata: string | null
  dpInfo: string | null
}

const table = AppResources.downloadMaterials
const getMaterialsDB = async () => {
  const db = await getDB()
  await db.execute(`CREATE TABLE IF NOT EXISTS ${table} (
    id TEXT PRIMARY KEY, sinf TEXT NOT NULL, metadata TEXT, dp_info TEXT
  )`)
  return db
}
let connection: Promise<SQLite.Database> | undefined
const database = () => connection ??= getMaterialsDB()

export const downloadMaterials = {
  async put(key: string, materials: DownloadMaterials) {
    const db = await database()
    await db.execute(`INSERT INTO ${table} (id, sinf, metadata, dp_info) VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET sinf = excluded.sinf, metadata = excluded.metadata, dp_info = excluded.dp_info`,
      [key, materials.sinf, materials.metadata, materials.dpInfo])
  },
  async get(key: string): Promise<DownloadMaterials | null> {
    const db = await database()
    return await db.fetchOne<DownloadMaterials>(
      `SELECT sinf, metadata, dp_info AS dpInfo FROM ${table} WHERE id = ?`, [key]) ?? null
  },
  async remove(key: string) {
    const db = await database()
    await db.execute(`DELETE FROM ${table} WHERE id = ?`, [key])
  },
}

export const pruneDownloadMaterials = async (protectedKeys: ReadonlySet<string>) => {
  const db = await database()
  const rows = await db.fetchAll<{ id: string }>(`SELECT id FROM ${table}`)
  for (const { id } of rows) {
    if (!protectedKeys.has(id)) await downloadMaterials.remove(id)
  }
}
