import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { getRepoRootDir } from "../infrastructure/repo/repoPaths";
import { copyDirRecursive } from "../infrastructure/fileUtils/copyDir";

export type ChallengeFixItTemplateInput = {
  outDir: string;
  challengeId: string;
  projectId: string;
  title: string;
};

/**
 * Gera uma árvore de pacote a partir de `templates/challenge-fix-it` (determinístico).
 */
export async function generateChallengeFixItTemplate(params: ChallengeFixItTemplateInput): Promise<{ outDir: string }> {
  const repo = getRepoRootDir();
  const src = path.join(repo, "templates", "challenge-fix-it");
  await mkdir(params.outDir, { recursive: true });
  await copyDirRecursive({ src, dst: params.outDir });

  const manifestOld = path.join(params.outDir, "challenge.manifest.example.json");
  const manifestNew = path.join(params.outDir, "challenge.json");
  try {
    await rename(manifestOld, manifestNew);
  } catch {
    /* já renomeado ou ausente */
  }

  const raw = await readFile(manifestNew, "utf8");
  const manifest = JSON.parse(raw) as Record<string, unknown>;
  manifest.id = params.challengeId;
  manifest.projectId = params.projectId;
  manifest.title = params.title;
  await writeFile(manifestNew, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  return { outDir: params.outDir };
}
