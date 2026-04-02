import { readFile } from "node:fs/promises";

import { checkMasterMatrixIntegrity } from "@appsec/contracts";

import { getMasterMatrixPath } from "../infrastructure/repo/repoPaths";

export async function validateMasterMatrixFile(params?: { filePath?: string }): Promise<
  | { ok: true; version: number }
  | { ok: false; errors: string[] }
> {
  const p = params?.filePath ?? getMasterMatrixPath();
  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(p, "utf8"));
  } catch (e: unknown) {
    return { ok: false, errors: [e instanceof Error ? e.message : "Leitura/parsing JSON falhou"] };
  }
  const r = checkMasterMatrixIntegrity(raw);
  if (!r.ok) return { ok: false, errors: r.errors };
  return { ok: true, version: r.data.version };
}
