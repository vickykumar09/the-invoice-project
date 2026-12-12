import { SQLiteDatabase } from "expo-sqlite";

export const insertRow = async (
  connection: SQLiteDatabase,
  table: string,
  data: Record<string, any>
) => {
  const columns = Object.keys(data);
  const values = Object.values(data);
  const placeholders = columns.map(() => "?").join(", ");

  await connection.runAsync(
    `INSERT INTO ${table} (${columns.join(", ")})
    VALUES (${placeholders})`,
    values
  );
};