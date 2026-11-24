import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ChallengeManifestSchema } from "@appsec/contracts";
import { checkMissionPackage, checkMissionStarter } from "./missionGate";

describe("operation package quality gate", () => {
  const fixture = path.resolve(__dirname, "../platform/core/src/services/__tests__/fixtures/operation");
  it.each([
    ["stages/s1/checker.js", null, "operation-checker-missing"],
    ["hints/s2/1.md", null, "operation-hint-missing"],
    ["hints/s3/1.md", "A statement.", "operation-hint-not-question"],
    ["solution/stage-inputs/s2.txt", null, "operation-reference-input-missing"],
    ["starter/notes/s2.md", null, "operation-layer-missing"],
    ["solution/WRITEUP.md", null, "mission-writeup-missing"],
    ["solution/fixed", null, "mission-solution-missing"],
    ["literal.txt", "CTF{" + "0".repeat(32) + "}", "hunt-token-literal"],
  ] as const)("reports a package issue at %s", async (file, replacement, code) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "operation-package-"));
    try {
      fs.cpSync(fixture, dir, { recursive: true });
      if (replacement === null) fs.rmSync(path.join(dir, file), { recursive: true });
      else fs.writeFileSync(path.join(dir, file), replacement);
      const manifest = ChallengeManifestSchema.parse(JSON.parse(fs.readFileSync(path.join(dir, "challenge.json"), "utf8")));
      const issues = await checkMissionPackage(manifest, dir);
      expect(issues.map(i => i.code)).toContain(code);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  describe("reference chain", () => {
    let dir: string;
    const codes = async () => {
      const manifest = ChallengeManifestSchema.parse(JSON.parse(fs.readFileSync(path.join(dir, "challenge.json"), "utf8")));
      return (await checkMissionPackage(manifest, dir)).map(i => i.code);
    };
    beforeEach(() => {
      dir = fs.mkdtempSync(path.join(os.tmpdir(), "operation-chain-"));
      fs.cpSync(fixture, dir, { recursive: true });
    });
    afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

    it("accepts reference inputs that solve every stage on the starter and none on the fix", async () => {
      const found = await codes();
      expect(found).not.toContain("operation-reference-fails");
      expect(found).not.toContain("operation-fix-still-solves");
    });

    it("reports a reference chain that stops before the last stage", async () => {
      fs.writeFileSync(path.join(dir, "solution/stage-inputs/s1.txt"), "open east");
      expect(await codes()).toContain("operation-reference-fails");
    });

    it("reports a fix that still lets a stage be solved", async () => {
      fs.writeFileSync(path.join(dir, "solution/fixed/state.json"), '{"fixed": false}');
      expect(await codes()).toContain("operation-fix-still-solves");
    });
  });
});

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

  it("reports absent discovery files and literal tokens without disclosing their contents", async () => {
    const hunt = { harness: "checks/custom.js", referenceInput: "solution/custom-input.txt" };
    const fixture = { ...manifest(), hunt };
    const literal = "CTF{" + "0".repeat(32) + "}";
    await fs.promises.writeFile(path.join(pkg, "hints", "extra.txt"), literal);
    const result = await checkMissionPackage(fixture, pkg);
    const codes = result.map(issue => issue.code);
    expect(codes).toContain("hunt-harness-missing");
    expect(codes).toContain("hunt-reference-input-missing");
    expect(codes).toContain("hunt-token-literal");
    expect(JSON.stringify(result).includes(literal)).toBe(false);
    fs.mkdirSync(path.join(pkg, "checks"));
    fs.writeFileSync(path.join(pkg, hunt.harness), "// fixture");
    fs.writeFileSync(path.join(pkg, hunt.referenceInput), "note");
    fs.unlinkSync(path.join(pkg, "hints", "extra.txt"));
    const remaining = (await checkMissionPackage(fixture, pkg)).map(issue => issue.code);
    expect(remaining).toEqual(["hunt-reference-misses", "hunt-fix-still-reveals"]);
  });

  describe("discovery reference checks on the template example", () => {
    const hunt = { harness: "hunt/harness.js", referenceInput: "solution/reference-input.txt" };
    const codes = async () => (await checkMissionPackage({ ...manifest(), hunt }, pkg)).map(issue => issue.code);

    it("accepts the example: the reference input reveals on the starter and not on the fix", async () => {
      expect(await codes()).toEqual([]);
    });

    it("reports a reference input that reveals nothing on the starter", async () => {
      fs.writeFileSync(path.join(pkg, hunt.referenceInput), "something else");
      expect(await codes()).toContain("hunt-reference-misses");
    });

    it("reports a fix that still reveals the token", async () => {
      fs.copyFileSync(path.join(pkg, "starter", "note.json"), path.join(pkg, "solution", "fixed", "note.json"));
      expect(await codes()).toContain("hunt-fix-still-reveals");
    });

    it("reports a harness that never returns", async () => {
      fs.writeFileSync(path.join(pkg, hunt.harness), "exports.run = () => { for (;;) {} };");
      expect(await codes()).toEqual(["hunt-reference-misses", "hunt-fix-still-reveals"]);
    }, 15000);
  });

  it("ships a note example with a distinct answer for the starter and the fixed data", () => {
    const file = path.join(pkg, "hunt", "harness.js");
    expect(fs.existsSync(file)).toBe(true);
    const example = require(file);
    const input = fs.readFileSync(path.join(pkg, "solution", "reference-input.txt"), "utf8");
    const note = "classroom note";
    const starter = path.join(pkg, "starter");
    expect(example.run({ targetDir: starter, input, token: note }).output).toBe(note);
    expect(example.run({ targetDir: starter, input: "other", token: note }).output).toBe("");
    expect(example.run({ targetDir: path.join(pkg, "solution", "fixed"), input, token: note }).output).toBe("");
  });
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

  it.each([
    "api-security-01", "cicd-security-02", "fix-path-traversal-01", "iac-security-02", "k8s-container-01",
  ])("checks both the starter and the template for %s", async id => {
    fs.unlinkSync(path.join(pkg, "hints", "1.md"));
    fs.cpSync(path.join(pkg, "solution", "fixed"), path.join(pkg, "starter"), { recursive: true });
    const result = await checkMissionPackage({ ...manifest(), id }, pkg);
    expect(result.map(issue => issue.code)).toEqual(["mission-passes-untouched", "mission-hint-missing"]);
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
