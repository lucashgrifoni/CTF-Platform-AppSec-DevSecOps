import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ChallengeManifestSchema } from "@appsec/contracts";
import { checkMissionPackage, checkMissionStarter, missionsPendingTemplate } from "./missionGate";

describe("mission package quality gate", () => {
  let pkg: string;
  beforeEach(() => {
    pkg = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-template-test-"));
    fs.cpSync(path.resolve(__dirname, "../templates/challenge-fix-it"), pkg, { recursive: true });
  });
  afterEach(() => fs.rmSync(pkg, { recursive: true, force: true }));

  function manifest() {
    return ChallengeManifestSchema.parse(JSON.parse(fs.readFileSync(path.join(pkg, "challenge.json"), "utf8")));
  }
  function issues() {
    return checkMissionPackage(manifest(), pkg);
  }
  it("accepts the runnable template and leaves the starter untouched", async () => {
    expect(manifest().format).toBe("mission");
    const file = path.join(pkg, "starter", "score.cjs");
    const before = fs.readFileSync(file);
    expect(await issues()).toEqual([]);
    expect(fs.readFileSync(file)).toEqual(before);
  });

  it.each([
    ["hints/1.md", undefined, "mission-hint-missing"],
    ["hints/2.md", "  ", "mission-hint-missing"],
    ["hints/3.md", "Check the bounds.", "mission-hint-not-question"],
    ["solution/WRITEUP.md", " ", "mission-writeup-missing"],
    ["solution/fixed", undefined, "mission-solution-missing"],
    ["solution/fixed/score.cjs", "exports.acceptScore = () => false;", "mission-solution-fails"],
    ["lab-tests/run.js", undefined, "mission-lab-cases-insufficient"],
  ] as const)("reports %s with %j as %s", async (file, replacement, code) => {
    const target = path.join(pkg, file);
    if (replacement === undefined) fs.rmSync(target, { recursive: true, force: true });
    else fs.writeFileSync(target, replacement);
    expect(await issues()).toContainEqual(expect.objectContaining({ code }));
  });

  it("reports a reference overlay that cannot be applied to the starter", async () => {
    const file = path.join(pkg, "solution", "fixed", "score.cjs");
    fs.unlinkSync(file);
    fs.mkdirSync(file);
    expect(await issues()).toContainEqual(expect.objectContaining({ code: "mission-solution-fails" }));
  });

  it("rejects a report that is one malicious case short", async () => {
    const file = path.join(pkg, "lab-tests", "run.js");
    fs.renameSync(file, path.join(pkg, "lab-tests", "original.cjs"));
    fs.writeFileSync(file, `
      exports.runLabTests = async args => {
        const result = await require("./original.cjs").runLabTests(args);
        const malicious = result.cases.filter(entry => entry.kind === "malicious");
        for (const entry of malicious.slice(2)) delete entry.kind;
        return result;
      };`);
    expect(await issues()).toContainEqual(expect.objectContaining({ code: "mission-lab-cases-insufficient" }));
  });

  it.each([["malicious", "legitimate"], ["legitimate", "malicious"]])(
    "checks the count of %s cases independently", async (kind, other) => {
      const file = path.join(pkg, "lab-tests", "run.js");
      fs.renameSync(file, path.join(pkg, "lab-tests", "original.cjs"));
      fs.writeFileSync(file, `
        exports.runLabTests = async args => {
          const result = await require("./original.cjs").runLabTests(args);
          for (const entry of result.cases) if (entry.kind === "${kind}") entry.kind = "${other}";
          return result;
        };`);
      expect(await issues()).toContainEqual(expect.objectContaining({ code: "mission-lab-cases-insufficient" }));
    },
  );

  it("retains starter checks for exactly the five pending missions", async () => {
    expect([...missionsPendingTemplate].sort()).toEqual([
      "api-security-01", "cicd-security-02", "fix-path-traversal-01", "iac-security-02", "k8s-container-01",
    ]);
    fs.rmSync(path.join(pkg, "hints"), { recursive: true });
    fs.cpSync(path.join(pkg, "solution", "fixed"), path.join(pkg, "starter"), { recursive: true });
    const result = await checkMissionPackage({ ...manifest(), id: "api-security-01" }, pkg);
    expect(result.map(issue => issue.code)).toEqual(["mission-passes-untouched"]);
  });
});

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
