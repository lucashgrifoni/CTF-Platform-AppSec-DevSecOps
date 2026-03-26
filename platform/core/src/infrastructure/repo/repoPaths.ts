import path from "node:path";

export function getRepoRootDir(): string {
  // platform/core/src/infrastructure/repo -> repo root
  return path.resolve(__dirname, "../../../../../");
}

export function getProjectsDir(): string {
  return path.join(getRepoRootDir(), "projects");
}

export function getMasterMatrixPath(): string {
  return path.join(getProjectsDir(), "catalog", "master-challenge-matrix.json");
}

export function getChallengePackagePath(challengeId: string): string {
  return path.join(getProjectsDir(), "challenges", challengeId);
}

