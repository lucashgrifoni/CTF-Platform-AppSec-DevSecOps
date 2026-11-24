import { homedir } from "node:os";
import path from "node:path";

/**
 * Resolves the lab's state directory (profile, progress, caches).
 * Same convention as the CLI: `APPSEC_CTF_HOME` or `~/.appsec-ctf`.
 */
export function getStateDir(): string {
  const fromEnv = process.env.APPSEC_CTF_HOME?.trim();
  if (fromEnv?.length) return path.resolve(fromEnv);
  return path.join(homedir(), ".appsec-ctf");
}

export function profilesPath(stateDir: string): string {
  return path.join(stateDir, "profiles.json");
}

export function settingsPath(stateDir: string): string {
  return path.join(stateDir, "settings.json");
}

export function installKeyPath(stateDir: string): string {
  return path.join(stateDir, "secrets", "install.key");
}

export function progressPath(stateDir: string): string {
  return path.join(stateDir, "progress.json");
}

export function catalogCachePath(stateDir: string): string {
  return path.join(stateDir, "catalog-cache.json");
}

export function workspacesRootPath(stateDir: string): string {
  return path.join(stateDir, "workspaces");
}

export function workspacePath(stateDir: string, ids: { profileId: string; challengeId: string }): string {
  return path.join(workspacesRootPath(stateDir), ids.profileId, ids.challengeId);
}

export function workshopTracksPath(stateDir: string): string {
  return path.join(stateDir, "workshop-tracks.json");
}

export function workshopProjectSessionsPath(stateDir: string): string {
  return path.join(stateDir, "workshop-project-sessions.json");
}
