import fs from "node:fs/promises";
import path from "node:path";

/**
 * JSON read/write tolerant to a missing file (ENOENT -> null).
 * `writeJsonAtomic` uses a temporary file and `rename` (with a Windows fallback).
 */
export const jsonFileStore = {
  async readJsonFile<T>(filePath: string): Promise<T | null> {
    try {
      const raw = await fs.readFile(filePath, "utf8");
      return JSON.parse(raw) as T;
    } catch (e: unknown) {
      const code = (e as { code?: string })?.code;
      if (code === "ENOENT") return null;
      throw e;
    }
  },

  async writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    const payload = `${JSON.stringify(data, null, 2)}\n`;
    await fs.writeFile(tmp, payload, "utf8");
    try {
      await fs.rename(tmp, filePath);
    } catch {
      await fs.copyFile(tmp, filePath);
      await fs.unlink(tmp).catch(() => undefined);
    }
  },
};
