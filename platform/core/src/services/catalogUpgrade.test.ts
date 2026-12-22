import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getMasterMatrixPath } from "../infrastructure/repo/repoPaths";
import { bootstrapLab, createOrActivateProfile, getCatalogMatrix, startChallenge } from "./appsecCtfPlatform";
import { buildLocalLeaderboardView } from "./leaderboardApplication";
import { getPlayerReport } from "./reportApplication";

/**
 * Up to 4.0.1, bootstrap copied the catalog to `catalog-cache.json` in the state
 * directory and everything read the copy. After an upgrade the player kept the old
 * catalog, with the new missions "not found", until they ran bootstrap again.
 */
let home: string;
let installedVersion: number;

beforeEach(async () => {
  home = await fs.mkdtemp(path.join(os.tmpdir(), "ctf-catalog-upgrade-"));
  vi.stubEnv("APPSEC_CTF_HOME", home);
  const matrix = JSON.parse(await fs.readFile(getMasterMatrixPath(), "utf8"));
  installedVersion = matrix.version;
  const old = matrix.challenges.filter((c: { projectId: string }) => c.projectId !== "cloud-security");
  await fs.writeFile(
    path.join(home, "catalog-cache.json"),
    JSON.stringify({ ...matrix, version: installedVersion + 1, projects: matrix.projects.filter((p: { id: string }) => p.id !== "cloud-security"), challenges: old }),
  );
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await fs.rm(home, { recursive: true, force: true });
});

it("a state directory from an older version sees the catalog of the installed version", async () => {
  const { challenges, projects } = await getCatalogMatrix();
  expect(challenges.some((c) => c.id === "cloud-security-01")).toBe(true);
  expect(projects.some((p) => p.id === "cloud-security")).toBe(true);

  const { profileId } = await createOrActivateProfile({ displayName: "Upgrader" });
  await expect(startChallenge({ profileId, challengeId: "cloud-security-01" })).resolves.toMatchObject({
    workspacePath: expect.stringContaining("cloud-security-01"),
  });
  expect((await getPlayerReport({ profileId })).report.catalog.playable).toBe(challenges.filter((c) => c.format !== "concept").length);
  expect((await buildLocalLeaderboardView()).catalogVersion).toBe(installedVersion);
});

it("bootstrap leaves no copy of the catalog in a new state directory", async () => {
  await fs.rm(path.join(home, "catalog-cache.json"));
  await bootstrapLab();
  expect(await fs.readdir(home)).not.toContain("catalog-cache.json");
});
