import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { stableStringify } from "./hash";
import type { ChallengeManifest, ProgressState } from "@appsec/contracts";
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
  return matchesSecret(discoveryFlag(key, row), value);
}

function matchesSecret(secret: string, value: string): boolean {
  const expected = Buffer.from(secret);
  const submitted = Buffer.from(value);
  return submitted.length === expected.length && timingSafeEqual(submitted, expected);
}

type OperationState = NonNullable<ProgressState["operation"]>;

/** Receipt for one solved stage, chained to the previous stage's receipt. */
export function operationReceipt(key: Buffer, row: ProgressState, state: OperationState, stageId: string,
  previousReceipt: string, stamps: Record<string, string>): string {
  return createHmac("sha256", key)
    .update([row.profileId, row.challengeId, state.nonce, stageId, previousReceipt, stableStringify(stamps)].join("\n"))
    .digest("hex").slice(0, 32);
}

/** The operation's final token, derived from the receipt of the stage before the last one. */
export function operationFlag(key: Buffer, row: ProgressState, state: OperationState, penultimateReceipt: string): string {
  const digest = createHmac("sha256", key)
    .update(["operation-flag", row.profileId, row.challengeId, state.nonce, penultimateReceipt].join("\n"))
    .digest("hex").slice(0, 32);
  return `CTF{${digest}}`;
}

/** Verifies imported or previously stored records before accepting a flag for this attempt. */
export function verifyOperationFlag(
  key: Buffer, row: ProgressState, stages: NonNullable<ChallengeManifest["operation"]>["stages"], value: string,
): "captured" | "stages-required" | "miss" {
  const state = row.operation;
  if (!state || !stages.every(({ id }) => Object.hasOwn(state.records, id))) return "stages-required";
  let previous = "";
  for (const { id } of stages) {
    const record = state.records[id];
    if (!matchesSecret(operationReceipt(key, row, state, id, previous, record.stamps), record.receipt)) return "miss";
    previous = record.receipt;
  }
  const penultimate = state.records[stages[stages.length - 2].id];
  return matchesSecret(operationFlag(key, row, state, penultimate.receipt), value) ? "captured" : "miss";
}
