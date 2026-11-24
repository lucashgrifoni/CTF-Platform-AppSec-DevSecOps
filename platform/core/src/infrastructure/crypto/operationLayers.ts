import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import type { ChallengeManifest, ProgressState } from "@appsec/contracts";

/**
 * Layered workspace for operations: the files a stage lists in `layer` are kept encrypted in
 * the student's workspace until the previous stage is solved. Each file `x` is replaced by
 * `x.locked` (AES-256-GCM). The key for stage N is derived from the installation key, the
 * operation nonce and the stage id, so a reset (new nonce) produces new keys.
 *
 * Local-mode limit, stated in the docs: whoever reads the installation key on their own disk
 * can derive these keys. Layers keep later stages out of view while playing; they are not a
 * guarantee against someone determined to look.
 */

type Operation = NonNullable<ChallengeManifest["operation"]>;
type OperationState = NonNullable<ProgressState["operation"]>;

const SUFFIX = ".locked";

function layerKey(installKey: Buffer, nonce: string, stageId: string): Buffer {
  return createHmac("sha256", installKey).update(["operation-layer", nonce, stageId].join("\n")).digest();
}

function inside(root: string, relative: string): string {
  const target = path.resolve(root, relative);
  const rel = path.relative(root, target);
  if (rel === "" || rel.startsWith("..") || path.isAbsolute(rel)) throw new Error(`Layer path escapes the workspace: ${relative}`);
  return target;
}

async function exists(file: string): Promise<boolean> {
  return fs.stat(file).then(() => true, () => false);
}

/** Encrypts every layer of stages 2..n in a freshly copied workspace. Stage 1 is never locked. */
export async function lockLayers(workspace: string, operation: Operation, state: OperationState, installKey: Buffer): Promise<void> {
  for (const stage of operation.stages.slice(1)) {
    const key = layerKey(installKey, state.nonce, stage.id);
    for (const relative of stage.layer ?? []) {
      const file = inside(workspace, relative);
      if (!(await exists(file))) continue;
      const iv = randomBytes(12);
      const cipher = createCipheriv("aes-256-gcm", key, iv);
      const data = Buffer.concat([cipher.update(await fs.readFile(file)), cipher.final()]);
      const sealed = { v: 1, stage: stage.id, iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: data.toString("base64") };
      await fs.writeFile(file + SUFFIX, JSON.stringify(sealed));
      await fs.rm(file);
    }
  }
}

/** Decrypts the layer of one stage, if it is still locked in the workspace. */
export async function unlockLayer(workspace: string, operation: Operation, stageIndex: number, state: OperationState, installKey: Buffer): Promise<void> {
  const stage = operation.stages[stageIndex];
  if (!stage) return;
  const key = layerKey(installKey, state.nonce, stage.id);
  for (const relative of stage.layer ?? []) {
    const file = inside(workspace, relative);
    if (!(await exists(file + SUFFIX))) continue;
    const sealed = JSON.parse(await fs.readFile(file + SUFFIX, "utf8")) as { iv: string; tag: string; data: string };
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(sealed.iv, "base64"));
    decipher.setAuthTag(Buffer.from(sealed.tag, "base64"));
    const plain = Buffer.concat([decipher.update(Buffer.from(sealed.data, "base64")), decipher.final()]);
    await fs.writeFile(file, plain);
    await fs.rm(file + SUFFIX);
  }
}

/** Opens every layer the recorded stages have earned: stage N+1 opens once stage N is recorded. */
export async function unlockEarnedLayers(workspace: string, operation: Operation, state: OperationState, installKey: Buffer): Promise<void> {
  for (let index = 1; index < operation.stages.length; index += 1) {
    if (state.records[operation.stages[index - 1].id]) await unlockLayer(workspace, operation, index, state, installKey);
  }
}
