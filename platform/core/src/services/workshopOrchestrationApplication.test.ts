import os from "node:os";
import path from "node:path";
import fs from "node:fs/promises";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { bootstrapLab } from "./appsecCtfPlatform";
import { workshopExport } from "./workshopOrchestrationApplication";

describe("workshop export guardrails", () => {
  let stateHome: string;
  let prevHome: string | undefined;

  beforeEach(async () => {
    prevHome = process.env.APPSEC_CTF_HOME;
    stateHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-state-"));
    process.env.APPSEC_CTF_HOME = stateHome;
    await bootstrapLab();
  });

  afterEach(async () => {
    // Without this the suite left one temp state dir behind per run, and
    // assigning `undefined` back would store the string "undefined".
    if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
    else process.env.APPSEC_CTF_HOME = prevHome;
    await fs.rm(stateHome, { recursive: true, force: true });
  });

  it("rejects an outPath outside the exports directory", async () => {
    const outside = path.resolve(stateHome, "..", "outside-export.json");
    await expect(workshopExport({ outPath: outside })).rejects.toThrow(/outside allowed area/i);
  });

  it("rejects traversal that climbs back out of the exports directory", async () => {
    const traversal = path.join(stateHome, "exports", "..", "..", "escaped.json");
    await expect(workshopExport({ outPath: traversal })).rejects.toThrow(/outside allowed area/i);
  });

  it("accepts a path inside the exports directory and actually writes it", async () => {
    const inside = path.join(stateHome, "exports", "cohort.json");
    const result = await workshopExport({ outPath: inside });

    expect(result.exportedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    // The guard is only useful if the allowed path still works end to end.
    const written = JSON.parse(await fs.readFile(inside, "utf8")) as Record<string, unknown>;
    expect(written).toHaveProperty("exportedAt");
  });

  it("resolves a relative outPath into the exports directory rather than the cwd", async () => {
    await workshopExport({ outPath: "relative-export.json" });
    const expected = path.join(stateHome, "exports", "relative-export.json");
    await expect(fs.access(expected)).resolves.toBeUndefined();
  });
});
