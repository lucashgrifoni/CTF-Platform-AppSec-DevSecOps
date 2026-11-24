import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type { ProgressState } from "@appsec/contracts";
import { installKeyPath } from "../state/statePaths";

export function newDiscoveryNonce(): string {
  return randomBytes(16).toString("hex");
}

export async function loadInstallKey(stateDir: string): Promise<Buffer> {
  const file = installKeyPath(stateDir);
  async function readKey() {
    const key = await fs.readFile(file);
    if (key.length !== 32) throw new Error("Invalid discovery installation key.");
    return key;
  }
  try {
    return await readKey();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  const directory = path.dirname(file);
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  const temporary = path.join(directory, randomUUID());
  const handle = await fs.open(temporary, "wx", 0o600);
  try {
    try {
      await handle.writeFile(randomBytes(32));
    } finally {
      await handle.close();
    }
    // Publish complete bytes without replacing a key created by another process.
    try {
      await fs.link(temporary, file);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    }
    return await readKey();
  } finally {
    await fs.unlink(temporary);
  }
}

/** The row's token, computed in memory; never write it to a file. */
export function discoveryFlag(key: Buffer, row: ProgressState): string {
  if (!row.huntNonce) throw new Error("Start the discovery mission first.");
  const digest = createHmac("sha256", key)
    .update([row.profileId, row.challengeId, row.huntNonce].join("\n")).digest("hex");
  return `CTF{${digest.slice(0, 32)}}`;
}

export function matchesDiscoveryFlag(key: Buffer, row: ProgressState, value: string): boolean {
  const expected = Buffer.from(discoveryFlag(key, row));
  const submitted = Buffer.from(value);
  return submitted.length === expected.length && timingSafeEqual(submitted, expected);
}
