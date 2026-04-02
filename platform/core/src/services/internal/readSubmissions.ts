import fs from "node:fs/promises";
import path from "node:path";

import { validateEvidenceBundle, type EvidenceBundle } from "@appsec/contracts";

export async function readValidatedSubmissions(stateDir: string): Promise<EvidenceBundle[]> {
  const dir = path.join(stateDir, "submissions");
  let names: string[] = [];
  try {
    names = await fs.readdir(dir);
  } catch (e: unknown) {
    if ((e as { code?: string } | null | undefined)?.code === "ENOENT") return [];
    throw e;
  }
  const files = names.filter((n) => n.toLowerCase().endsWith(".json")).sort((a, b) => a.localeCompare(b));
  const out: EvidenceBundle[] = [];
  for (const f of files) {
    const full = path.join(dir, f);
    let raw: unknown;
    try {
      raw = JSON.parse(await fs.readFile(full, "utf8"));
    } catch {
      continue;
    }
    const v = validateEvidenceBundle(raw);
    if (v.success) out.push(v.data);
  }
  return out;
}

