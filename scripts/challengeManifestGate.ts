import fs from "node:fs";
import path from "node:path";

import { ChallengeManifestInputSchema } from "@appsec/contracts";

function relPosix(repo: string, absolute: string): string {
  return path.relative(repo, absolute).split(path.sep).join("/");
}

function readOrParseErrorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  return "error reading or parsing challenge.json";
}

/**
 * Validates each `projects/challenges/<id>/challenge.json` with `ChallengeManifestInputSchema`
 * and confirms that `id` in the file matches the expected id (folder / matrix).
 */
export function collectChallengeJsonZodErrors(
  challengeIds: readonly string[],
  repoRoot: string = process.cwd(),
): string[] {
  const packagesRoot = path.join(repoRoot, "projects", "challenges");
  const expertRoot = path.join(repoRoot, "projects", "expert");
  const errors: string[] = [];
  for (const id of [...challengeIds].sort((a, b) => a.localeCompare(b))) {
    // Expert operations live in projects/expert/<id>/, everything else in projects/challenges/<id>/.
    const expertDir = path.join(expertRoot, id);
    const packageDir = fs.statSync(expertDir, { throwIfNoEntry: false })?.isDirectory() ? expertDir : path.join(packagesRoot, id);
    const filePath = path.join(packageDir, "challenge.json");
    let raw: unknown;
    try {
      raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch (e: unknown) {
      const msg = readOrParseErrorMessage(e);
      errors.push(`Challenge "${id}": challenge.json unreadable (${relPosix(repoRoot, filePath)}): ${msg}`);
      continue;
    }
    const r = ChallengeManifestInputSchema.safeParse(raw);
    if (!r.success) {
      const detail = r.error.issues
        .slice(0, 12)
        .map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`)
        .join("; ");
      errors.push(
        `Challenge "${id}": challenge.json does not conform to ChallengeManifest (${relPosix(repoRoot, filePath)}): ${detail}`,
      );
      continue;
    }
    if (r.data.id !== id) {
      errors.push(
        `Challenge "${id}": "id" field in challenge.json ("${r.data.id}") differs from package/matrix id.`,
      );
    }
  }
  return errors;
}
