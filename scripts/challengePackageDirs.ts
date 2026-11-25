import fs from "node:fs";
import path from "node:path";

function relPosix(repo: string, absolute: string): string {
  return path.relative(repo, absolute).split(path.sep).join("/");
}

/**
 * Ensures each matrix id has a package directory in `projects/challenges/<id>`.
 * `repoRootForPackages` allows tests with a temporary tree (default: cwd).
 */
export function collectMissingChallengePackageDirs(
  challengeIds: readonly string[],
  repoRootForPackages: string = process.cwd(),
): string[] {
  const packagesRoot = path.join(repoRootForPackages, "projects", "challenges");
  const expertRoot = path.join(repoRootForPackages, "projects", "expert");
  const errors: string[] = [];
  for (const id of [...challengeIds].sort((a, b) => a.localeCompare(b))) {
    // Expert operations live in projects/expert/<id>/, everything else in projects/challenges/<id>/.
    const expertDir = path.join(expertRoot, id);
    const dir = fs.statSync(expertDir, { throwIfNoEntry: false })?.isDirectory() ? expertDir : path.join(packagesRoot, id);
    let st: fs.Stats;
    try {
      st = fs.statSync(dir);
    } catch {
      errors.push(`Package folder missing for challenge "${id}" (expected: ${relPosix(repoRootForPackages, dir)}/)`);
      continue;
    }
    if (!st.isDirectory()) {
      errors.push(`Path for challenge "${id}" exists but is not a directory: ${relPosix(repoRootForPackages, dir)}`);
    }
  }
  return errors;
}
