import fs from "node:fs/promises";
import path from "node:path";

import { validateEvidenceBundle, type EvidenceBundle } from "@appsec/contracts";

import { hashJsonDeterministic } from "../../infrastructure/crypto/hash";

/**
 * Reads the stored evidence bundles that feed the leaderboard, the dashboard and the
 * workshop view.
 *
 * `submitEvidence` refuses a bundle whose `validationResult` does not match the
 * validation this platform recorded, but it is not the only way a file arrives in
 * `submissions/`: the directory is a plain folder, so a document dropped in by hand was
 * read back and scored without any check at all. A bundle whose `validationResultHash`
 * did not even match its own `validationResult` — self-inconsistent, so broken on its
 * face — still reached the leaderboard with full points.
 *
 * Every bundle is now checked for that self-consistency before it is allowed to count.
 *
 * The limit of this check is worth stating plainly: the hash is a keyless SHA-256 and
 * the algorithm ships in this repository, so a local user who edits a verdict and
 * recomputes the hash still produces a bundle that passes here. That is not a hole this
 * layer can close — on a single-user local lab the participant owns the state directory.
 * The authoritative binding to a real validation happens at submit time, against
 * `progress.lastValidation`, which the platform writes itself. What this check buys is
 * that the read path no longer trusts a document it can prove is inconsistent.
 */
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
    if (!v.success) continue;

    // Self-inconsistent bundles do not count. See the note on this function.
    if (hashJsonDeterministic(v.data.validationResult) !== v.data.validationResultHash) continue;

    out.push(v.data);
  }
  return out;
}

