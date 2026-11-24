import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ChallengeManifestSchema } from "@appsec/contracts";
import { checkMissionStarter } from "./missionGate";

describe("mission starter quality gate", () => {
  const manifest = ChallengeManifestSchema.parse({
    id: "gate-test", projectId: "test-project", title: "Gate test",
    category: "appsec", difficulty: "easy", severity: "low",
    format: "mission", validator: { entry: "check.cjs" },
  });
  let pkg: string;
  let starterFile: string;
  let workspaceLog: string;

  beforeEach(() => {
    pkg = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-gate-test-"));
    const starter = path.join(pkg, "starter");
    fs.mkdirSync(path.join(starter, "src"), { recursive: true });
    fs.mkdirSync(path.join(pkg, "validator"));
    fs.writeFileSync(path.join(starter, "README.md"), "Exercise");
    starterFile = path.join(starter, "src", "answer.txt");
    workspaceLog = path.join(pkg, "workspace.txt");
    fs.writeFileSync(path.join(pkg, "validator", "check.cjs"), `
      const fs = require("node:fs");
      const path = require("node:path");
      exports.validate = (workspace) => {
        fs.writeFileSync(path.join(__dirname, "..", "workspace.txt"), workspace);
        const file = path.join(workspace, "src", "answer.txt");
        const ok = fs.existsSync(file) && fs.readFileSync(file, "utf8") === "complete";
        return { ok, findings: ok ? [] : [{ code: "unfinished", message: "Answer incomplete", severity: "low" }] };
      };
    `);
  });
  afterEach(() => fs.rmSync(pkg, { recursive: true, force: true }));

  it("rejects a README-only mission even when it has empty subdirectories", async () => {
    expect(await checkMissionStarter(manifest, pkg)).toContainEqual(
      expect.objectContaining({ code: "mission-starter-empty" }),
    );
  });

  it("rejects an already passing mission and removes the copy after validation", async () => {
    fs.writeFileSync(starterFile, "complete");
    expect(await checkMissionStarter(manifest, pkg)).toContainEqual(
      expect.objectContaining({ code: "mission-passes-untouched" }),
    );
    const workspace = fs.readFileSync(workspaceLog, "utf8");
    expect(path.dirname(workspace)).toBe(os.tmpdir());
    expect(fs.existsSync(workspace)).toBe(false);
    expect(fs.readFileSync(starterFile, "utf8")).toBe("complete");
  });

  it("accepts a mission rejected by its validator", async () => {
    fs.writeFileSync(starterFile, "unfinished");
    expect(await checkMissionStarter(manifest, pkg)).toEqual([]);
    expect(fs.existsSync(workspaceLog)).toBe(true);
  });

  it("reports a validator that could not run", async () => {
    fs.writeFileSync(starterFile, "unfinished");
    fs.writeFileSync(path.join(pkg, "validator", "check.cjs"), "exports.validate = () => { throw Error('broken'); };");
    expect(await checkMissionStarter(manifest, pkg)).toContainEqual(
      expect.objectContaining({ code: "validator-execution-failed" }),
    );
  });

  it("accepts a passing concept without running the validator", async () => {
    fs.writeFileSync(starterFile, "complete");
    expect(await checkMissionStarter({ ...manifest, format: "concept" }, pkg)).toEqual([]);
    expect(fs.existsSync(workspaceLog)).toBe(false);
  });
});
