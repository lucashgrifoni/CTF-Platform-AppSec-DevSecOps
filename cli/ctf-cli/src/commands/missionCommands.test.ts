import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Command } from "commander";
import { expect, it, vi } from "vitest";
import { createOrActivateProfile, generateChallengeFixItTemplate } from "@appsec/platform-core";
import * as repoPaths from "../../../../platform/core/src/infrastructure/repo/repoPaths";
import { registerChallenge } from "./challengeCmd";

it("serves hints and the earned write-up through the registered commands for a generated mission", async () => {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), "ctf-mission-cli-"));
  try {
    vi.stubEnv("APPSEC_CTF_HOME", home);
    const pkg = path.join(home, "package");
    const id = "local-practice";
    await generateChallengeFixItTemplate({ challengeId: id, projectId: "test-project", title: "Practice", outDir: pkg });
    const manifest = JSON.parse(await fs.readFile(path.join(pkg, "challenge.json"), "utf8"));
    expect(manifest.id).toBe(id);
    await fs.writeFile(path.join(home, "catalog.json"), JSON.stringify({
      schemaVersion: 1, version: 1, projects: [], challenges: [manifest],
    }));
    vi.spyOn(repoPaths, "getChallengePackagePath").mockReturnValue(pkg);
    vi.spyOn(repoPaths, "getMasterMatrixPath").mockReturnValue(path.join(home, "catalog.json"));
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    async function command(...args: string[]) {
      const cli = new Command().option("--json");
      registerChallenge(cli);
      log.mockClear();
      await cli.parseAsync(["challenge", ...args], { from: "user" });
      expect(log).toHaveBeenCalledTimes(1);
      return String(log.mock.calls[0][0]);
    }
    const first = await fs.readFile(path.join(pkg, "hints", "1.md"), "utf8");
    expect(await command("hint", id)).toBe(first.trimEnd());
    const third = await fs.readFile(path.join(pkg, "hints", "3.md"), "utf8");
    expect(JSON.parse(await command("hint", id, "3", "--json"))).toEqual({ ok: true, challengeId: id, n: 3, hint: third });

    await createOrActivateProfile({ displayName: "Reader" });
    const { workspacePath } = JSON.parse(await command("start", id, "--json"));
    expect(JSON.parse(await command("validate", id, "--json")).finalDecision).not.toBe("pass");
    await fs.cp(path.join(pkg, "solution", "fixed"), workspacePath, { recursive: true });
    expect(JSON.parse(await command("validate", id, "--json")).finalDecision).toBe("pass");
    const writeup = await fs.readFile(path.join(pkg, "solution", "WRITEUP.md"), "utf8");
    expect(await command("writeup", id)).toBe(writeup.trimEnd());
    expect(JSON.parse(await command("writeup", id, "--json"))).toEqual({ ok: true, challengeId: id, writeup });
  } finally {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    await fs.rm(home, { recursive: true, force: true });
  }
});
