import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { getRepoRootDir } from "../infrastructure/repo/repoPaths";
import { copyDirRecursive } from "../infrastructure/fileUtils/copyDir";

export type ChallengeFixItTemplateInput = {
  outDir: string;
  challengeId: string;
  projectId: string;
  title: string;
  /** Allow writing into a destination that already has entries. Default: false. */
  force?: boolean;
};

/** Entries already present in the destination, or [] when it does not exist. */
async function existingEntries(dir: string): Promise<string[]> {
  try {
    return await readdir(dir);
  } catch {
    return [];
  }
}

/**
 * Generates a package tree from `templates/challenge-fix-it` (deterministic).
 *
 * Refuses a destination that already has entries unless `force` is set.
 * copyDirRecursive overwrites file by file, so without this guard an `--out`
 * pointing at a populated directory — including the caller's own working
 * directory, which is what `--out ""` and `--out .` resolve to — replaced the
 * files there with template content and still reported success.
 */
export async function generateChallengeFixItTemplate(params: ChallengeFixItTemplateInput): Promise<{ outDir: string }> {
  const repo = getRepoRootDir();
  const src = path.join(repo, "templates", "challenge-fix-it");

  if (!params.force) {
    const present = await existingEntries(params.outDir);
    if (present.length > 0) {
      const sample = present.slice(0, 5).join(", ");
      const more = present.length > 5 ? `, and ${present.length - 5} more` : "";
      throw new Error(
        `Destination is not empty: ${params.outDir} (contains ${sample}${more}). ` +
          `Choose an empty directory, or pass force to overwrite it deliberately.`,
      );
    }
  }

  await mkdir(params.outDir, { recursive: true });
  await copyDirRecursive({ src, dst: params.outDir });

  const manifestOld = path.join(params.outDir, "challenge.manifest.example.json");
  const manifestNew = path.join(params.outDir, "challenge.json");
  try {
    await rename(manifestOld, manifestNew);
  } catch {
    /* already renamed or missing */
  }

  const raw = await readFile(manifestNew, "utf8");
  const manifest = JSON.parse(raw) as Record<string, unknown>;
  manifest.id = params.challengeId;
  manifest.projectId = params.projectId;
  manifest.title = params.title;
  await writeFile(manifestNew, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  return { outDir: params.outDir };
}
