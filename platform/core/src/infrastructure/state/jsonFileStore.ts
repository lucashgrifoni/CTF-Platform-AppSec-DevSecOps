import fs from "node:fs/promises";
import path from "node:path";

/**
 * Raised when a state file exists but does not contain valid JSON.
 *
 * `JSON.parse` throws a `SyntaxError` that names neither the file nor a remedy
 * ("Unexpected token 'N', ... is not valid JSON"). That message used to travel
 * straight to the terminal, so a user with a truncated `profiles.json` — an
 * interrupted write, a hand-edit — was told only that some token was unexpected,
 * with no way to learn which of the state files was at fault. The CLI promises in
 * docs/CLI_GUIDE.md that a non-zero exit always prints an actionable message.
 */
export class CorruptStateFileError extends Error {
  readonly filePath: string;

  constructor(filePath: string, reason: string) {
    super(
      `State file is not valid JSON: ${filePath}\n` +
        `  Reason: ${reason}\n` +
        `  Fix: repair the file, or delete it and let the CLI recreate it ` +
        `(the data it held is lost). Run 'ctf doctor' to check the other state files.`,
    );
    this.name = "CorruptStateFileError";
    this.filePath = filePath;
  }
}

/**
 * JSON read/write tolerant to a missing file (ENOENT -> null).
 * `writeJsonAtomic` uses a temporary file and `rename` (with a Windows fallback).
 */
export const jsonFileStore = {
  async readJsonFile<T>(filePath: string): Promise<T | null> {
    let raw: string;
    try {
      raw = await fs.readFile(filePath, "utf8");
    } catch (e: unknown) {
      const code = (e as { code?: string })?.code;
      if (code === "ENOENT") return null;
      throw e;
    }

    try {
      return JSON.parse(raw) as T;
    } catch (e: unknown) {
      throw new CorruptStateFileError(filePath, e instanceof Error ? e.message : String(e));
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
