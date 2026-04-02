import fs from "node:fs";
import path from "node:path";

function relPosix(repo: string, absolute: string): string {
  return path.relative(repo, absolute).split(path.sep).join("/");
}

/**
 * Garante que cada id da matriz tem diretório de package em `projects/challenges/<id>`.
 * `repoRootForPackages` permite testes com árvore temporária (default: cwd).
 */
export function collectMissingChallengePackageDirs(
  challengeIds: readonly string[],
  repoRootForPackages: string = process.cwd(),
): string[] {
  const packagesRoot = path.join(repoRootForPackages, "projects", "challenges");
  const errors: string[] = [];
  for (const id of [...challengeIds].sort((a, b) => a.localeCompare(b))) {
    const dir = path.join(packagesRoot, id);
    let st: fs.Stats;
    try {
      st = fs.statSync(dir);
    } catch {
      errors.push(`Pasta de package ausente para desafio "${id}" (esperado: ${relPosix(repoRootForPackages, dir)}/)`);
      continue;
    }
    if (!st.isDirectory()) {
      errors.push(`Caminho para desafio "${id}" existe mas não é um diretório: ${relPosix(repoRootForPackages, dir)}`);
    }
  }
  return errors;
}
