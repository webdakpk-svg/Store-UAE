import { db } from "./db";

// Reads an admin-editable JSON setting, falling back to the provided default.
export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await db.setting.findUnique({ where: { key } });
  return (row?.value as T | undefined) ?? fallback;
}
