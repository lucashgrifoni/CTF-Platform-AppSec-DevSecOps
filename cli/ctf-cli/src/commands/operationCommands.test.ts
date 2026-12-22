import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Command } from "commander";
import { expect, it, vi } from "vitest";
import { createOrActivateProfile } from "@appsec/platform-core";
import * as paths from "../../../../platform/core/src/infrastructure/repo/repoPaths";
import { registerChallenge } from "./challengeCmd";
import { EN } from "../messages/en";
import { PT } from "../messages/pt";

it("shows a single localized unlock error and projects only public stage progress", async () => {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), "operation-cli-"));
  try {
    vi.stubEnv("APPSEC_CTF_HOME", home);
    const pkg = path.resolve(__dirname, "../../../../platform/core/src/services/__tests__/fixtures/operation");
    const raw = JSON.parse(await fs.readFile(path.join(pkg, "challenge.json"), "utf8"));
    await fs.writeFile(path.join(home, "catalog.json"), JSON.stringify({
      schemaVersion: 1, version: 1, projects: [], challenges: [raw],
    }));
    vi.spyOn(paths, "getChallengePackagePath").mockReturnValue(pkg);
    vi.spyOn(paths, "getMasterMatrixPath").mockReturnValue(path.join(home, "catalog.json"));
    const { profileId } = await createOrActivateProfile({ displayName: "Reader" });
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(process, "exit").mockImplementation((code) => { throw new Error("exit " + code); });
    async function command(...args: string[]) {
      const cli = new Command().option("--json");
      registerChallenge(cli);
      log.mockClear();
      await cli.parseAsync(["--json", "challenge", ...args], { from: "user" });
    }
    await expect(command("start", raw.id)).rejects.toThrow("exit 1");
    expect(log).toHaveBeenCalledTimes(1);
    expect(JSON.parse(log.mock.calls[0][0])).toEqual({ ok: false, error: EN.EXPERT_LOCKED(0) });
    expect(PT.EXPERT_LOCKED(2)).toMatch(/2/);
    await command("hint", raw.id, "1", "--stage", "2");
    expect(log).toHaveBeenCalledTimes(1);
    expect(JSON.parse(log.mock.calls[0][0]).hint.trim()).toBe("Which agency matches?");
    const now = new Date(0).toISOString();
    await fs.writeFile(path.join(home, "progress.json"), JSON.stringify([{
      profileId, challengeId: raw.id, workspacePath: home, updatedAt: now,
      operation: { nonce: "1".repeat(32), scenario: { vaultAgency: "north" }, runs: { s1: 2, s2: 1 },
        records: { s1: { solvedAt: now, stamps: {}, receipt: "2".repeat(32), input: "open north" } } },
    }]));
    await command("progress", raw.id);
    expect(log).toHaveBeenCalledTimes(1);
    const output = JSON.parse(log.mock.calls[0][0]);
    expect(Object.keys(output).sort()).toEqual(["challengeId", "ok", "stages"]);
    expect(output.stages).toEqual(raw.operation.stages.map((s: { id: string; title: string }, i: number) => ({
      id: s.id, title: s.title, number: i + 1, solved: i === 0, solvedAt: i === 0 ? now : null, runs: [2, 1, 0][i],
    })));
  } finally {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    await fs.rm(home, { recursive: true, force: true });
  }
});
