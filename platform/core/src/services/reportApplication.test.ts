import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { bootstrapLab, createOrActivateProfile, startChallenge, validateChallenge } from "./appsecCtfPlatform";
import { getPlayerReport } from "./reportApplication";

let home: string;

beforeEach(async () => {
  home = await fs.mkdtemp(path.join(os.tmpdir(), "ctf-report-"));
  vi.stubEnv("APPSEC_CTF_HOME", home);
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await fs.rm(home, { recursive: true, force: true });
});

it("a workspace that does not load puts no local path or code in the report", async () => {
  await bootstrapLab();
  const { profileId } = await createOrActivateProfile({ displayName: "Player" });
  const challengeId = "api-security-16";
  const { workspacePath } = await startChallenge({ profileId, challengeId });
  await fs.writeFile(path.join(workspacePath, "executor.cjs"), 'require("./not-there.cjs");\n');
  const { report: validation } = await validateChallenge({ profileId, challengeId });
  // The validation keeps the full error for the player; only the report, made to be shared, drops it.
  expect(JSON.stringify(validation.executableTest.findings)).toContain("not-there.cjs");

  const { report, html } = await getPlayerReport({ profileId });
  expect(report.failingCases).toEqual([{ title: expect.stringMatching(/^Lab test error/), missions: 1 }]);
  for (const text of [html, JSON.stringify(report)]) {
    expect(text).not.toMatch(/not-there|Require stack|executor\.cjs|workspaces/);
    expect(text).not.toContain(path.basename(home));
  }
});
