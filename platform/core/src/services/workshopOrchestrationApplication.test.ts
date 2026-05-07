import os from "node:os";
import path from "node:path";
import fs from "node:fs/promises";

import { describe, expect, it } from "vitest";

import { bootstrapLab } from "./appsecCtfPlatform";
import { workshopExport } from "./workshopOrchestrationApplication";

describe("workshop export guardrails", () => {
  it("rejects outPath outside the safe exports directory", async () => {
    const stateHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-state-"));
    process.env.APPSEC_CTF_HOME = stateHome;
    await bootstrapLab();

    const outside = path.resolve(stateHome, "..", "outside-export.json");
    await expect(workshopExport({ outPath: outside })).rejects.toThrow(/outside allowed area/i);
  });
});

