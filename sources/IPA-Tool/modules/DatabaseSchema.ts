/** 判断指定数据表是否存在。 */
export const databaseTableExists = async (
  db: SQLite.Database,
  tableName: string,
) => Boolean(await db.fetchOne(
  "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
  [tableName],
))
