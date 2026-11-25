import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { isValidationSuccess, type ChallengeManifest } from "@appsec/contracts";
import { runChallengeValidator, runDiscoveryHarness, runStageChecker } from "@appsec/validation-runtime";
import { runChallengeLabTests } from "@appsec/lab-tests-runtime";

/**
 * Copies a package tree onto a workspace, overwriting files that already exist.
 *
 * `fs.cpSync` is not used: on Linux with Node 22 its native implementation aborts the whole
 * process when a directory in the source meets a file of the same name in the destination,
 * instead of throwing. The gate deliberately feeds it that case (a reference overlay that
 * cannot be applied), so the copy has to fail with an ordinary, catchable error.
 */
function copyTree(source: string, destination: string): void {
  fs.mkdirSync(destination, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isDirectory()) {
      if (fs.statSync(to, { throwIfNoEntry: false })?.isFile()) {
        throw new Error(`cannot copy directory ${entry.name} over an existing file`);
      }
      copyTree(from, to);
    } else {
      fs.copyFileSync(from, to);
    }
  }
}

// The runtime also returns a failing decision when the validator itself is broken.
const runtimeErrors = new Set([
  "validator-path-traversal", "validator-load-failed", "validator-missing-entrypoint",
  "validator-execution-failed", "lab-tests-execution-failed", "lab-tests-exec-error",
]);

export async function checkMissionStarter(
  manifest: ChallengeManifest,
  challengePackagePath: string,
): Promise<{ code: string; message: string }[]> {
  if (manifest.format !== "mission") return [];

  const starter = path.join(challengePackagePath, "starter");
  const issues: { code: string; message: string }[] = [];
  const files = fs.existsSync(starter) ? fs.readdirSync(starter, { recursive: true, withFileTypes: true }) : [];
  if (!files.some((entry) => entry.isFile() && entry.name.toLowerCase() !== "readme.md")) {
    issues.push({ code: "mission-starter-empty", message: `${manifest.id}: starter contains no files to fix` });
  }
  if (!fs.existsSync(starter)) return issues;

  const workspacePath = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-mission-"));
  try {
    copyTree(starter, workspacePath);
    const result = await runChallengeValidator({ manifest, challengePackagePath, workspacePath });
    if (isValidationSuccess(result)) {
      issues.push({
        code: "mission-passes-untouched",
        message: `${manifest.id}: ${result.aggregateValidatorId} returned finalDecision=pass on the untouched starter`,
      });
    }
    for (const finding of [...result.challengeSpecific.findings, ...result.executableTest.findings]) {
      if (runtimeErrors.has(finding.code)) {
        issues.push({ code: finding.code, message: `${manifest.id}: ${finding.message}` });
      }
    }
    return issues;
  } finally {
    fs.rmSync(workspacePath, { recursive: true, force: true });
  }
}

// The reference input must reveal a random test token on the original starter and must not
// reveal it once `solution/fixed/` is overlaid.
function checkDiscoveryReference(
  manifest: ChallengeManifest,
  challengePackagePath: string,
  report: (code: string, detail: string) => void,
) {
  const hunt = manifest.hunt!;
  const harnessPath = path.join(challengePackagePath, hunt.harness);
  const input = fs.readFileSync(path.join(challengePackagePath, hunt.referenceInput), "utf8");
  const token = `CTF{${randomBytes(16).toString("hex")}}`;
  const starter = path.join(challengePackagePath, "starter");

  const original = runDiscoveryHarness({ harnessPath, targetDir: starter, input, token });
  if (!original.ok || !original.output.includes(token)) {
    report("hunt-reference-misses", `reference input does not reveal the token on the starter${original.ok ? "" : ` (${original.reason})`}`);
  }

  const fixed = path.join(challengePackagePath, "solution", "fixed");
  if (!fs.existsSync(fixed)) return;
  const overlay = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-mission-discovery-"));
  try {
    copyTree(starter, overlay);
    copyTree(fixed, overlay);
    const after = runDiscoveryHarness({ harnessPath, targetDir: overlay, input, token });
    if (!after.ok || after.output.includes(token)) {
      report("hunt-fix-still-reveals", `reference input ${after.ok ? "still reveals the token" : `fails to run (${after.reason})`} on the reference fix`);
    }
  } finally {
    fs.rmSync(overlay, { recursive: true, force: true });
  }
}

function readMarkdown(file: string): string {
  return fs.statSync(file, { throwIfNoEntry: false })?.isFile() ? fs.readFileSync(file, "utf8").trim() : "";
}

function checkOperationFiles(operation: NonNullable<ChallengeManifest["operation"]>, directory: string, id: string) {
  const issues: { code: string; message: string }[] = [];
  function report(code: string, detail: string) {
    issues.push({ code, message: id + ": " + detail });
  }
  if (!fs.statSync(directory, { throwIfNoEntry: false })?.isDirectory()) {
    report("missing-challenge-package", "Operation package directory is missing");
    return issues;
  }
  const files = fs.readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile()).map(entry => path.join(entry.parentPath, entry.name));
  const names = new Set(files.map(file => path.relative(directory, file).split(path.sep).join("/")));
  for (const stage of operation.stages) {
    if (!names.has(stage.checker)) report("operation-checker-missing", stage.id + ": missing checker");
    for (const file of stage.layer ?? []) {
      if (!names.has("starter/" + file)) report("operation-layer-missing", stage.id + ": layer file starter/" + file + " is missing");
    }
    if (!names.has("solution/stage-inputs/" + stage.id + ".txt")) {
      report("operation-reference-input-missing", stage.id + ": missing reference input");
    }
    for (const n of [1, 2, 3]) {
      const file = "hints/" + stage.id + "/" + n + ".md";
      if (n > 1 && !names.has(file)) continue;
      const hint = readMarkdown(path.join(directory, file));
      if (!hint) report("operation-hint-missing", file + " is missing or empty");
      else if (!hint.includes("?")) report("operation-hint-not-question", file + " must contain a question");
    }
  }
  if (!readMarkdown(path.join(directory, "solution", "WRITEUP.md"))) report("mission-writeup-missing", "Missing write-up");
  if (!fs.statSync(path.join(directory, "solution", "fixed"), { throwIfNoEntry: false })?.isDirectory()) {
    report("mission-solution-missing", "Missing reference fix");
  }
  if (files.some(file => /CTF\{[0-9a-f]{32}\}/.test(fs.readFileSync(file, "latin1")))) {
    report("hunt-token-literal", "Package contains a literal token");
  }
  const allInputs = operation.stages.every(stage => names.has("solution/stage-inputs/" + stage.id + ".txt"));
  const allCheckers = operation.stages.every(stage => names.has(stage.checker));
  if (allInputs && allCheckers) checkOperationChain(operation, directory, report);
  return issues;
}

// Runs the reference stage inputs in order against `starter/` (each must solve, and the last
// must reveal a random test token), then against `starter/` with `solution/fixed/` overlaid
// (none may solve). The scenario is the first value of each randomize list.
function checkOperationChain(
  operation: NonNullable<ChallengeManifest["operation"]>,
  directory: string,
  report: (code: string, detail: string) => void,
) {
  const scenario = Object.fromEntries(Object.entries(operation.randomize).map(([name, values]) => [name, values[0]]));
  const token = `CTF{${randomBytes(16).toString("hex")}}`;
  const starter = path.join(directory, "starter");
  const inputs = operation.stages.map(stage => fs.readFileSync(path.join(directory, "solution", "stage-inputs", stage.id + ".txt"), "utf8"));
  const solvedAt = new Date(0).toISOString();
  const run = (targetDir: string, index: number, previous: { stamps: Record<string, string>; solvedAt: string } | null) =>
    runStageChecker({
      checkerPath: path.join(directory, operation.stages[index].checker),
      targetDir, input: inputs[index], scenario, previous,
      token: index === operation.stages.length - 1 ? token : undefined,
    });

  const previousOnStarter: ({ stamps: Record<string, string>; solvedAt: string } | null)[] = [];
  let previous: { stamps: Record<string, string>; solvedAt: string } | null = null;
  for (const [index, stage] of operation.stages.entries()) {
    previousOnStarter.push(previous);
    const result = run(starter, index, previous);
    const last = index === operation.stages.length - 1;
    if (!result.ok || !result.solved || (last && !result.output.includes(token))) {
      report("operation-reference-fails", `${stage.id}: the reference input does not ${last ? "reveal the token" : "solve the stage"} on the starter${result.ok ? "" : ` (${result.reason})`}`);
      return;
    }
    previous = { stamps: result.stamps, solvedAt };
  }

  const fixed = path.join(directory, "solution", "fixed");
  if (!fs.existsSync(fixed)) return;
  const overlay = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-operation-fixed-"));
  try {
    copyTree(starter, overlay);
    copyTree(fixed, overlay);
    for (const [index, stage] of operation.stages.entries()) {
      const result = run(overlay, index, previousOnStarter[index]);
      if (!result.ok || result.solved || result.output.includes(token)) {
        report("operation-fix-still-solves", `${stage.id}: the reference input ${result.ok ? "still solves the stage" : `fails to run (${result.reason})`} on the reference fix`);
      }
    }
  } finally {
    fs.rmSync(overlay, { recursive: true, force: true });
  }
}

// The validator must refuse the untouched starter and accept the reference fix, and the lab
// must carry at least 3 malicious and 1 legitimate case, as for missions.
async function checkOperationValidation(manifest: ChallengeManifest, challengePackagePath: string) {
  const issues: { code: string; message: string }[] = [];
  const report = (code: string, detail: string) => issues.push({ code, message: `${manifest.id}: ${detail}` });
  const starter = path.join(challengePackagePath, "starter");
  const fixed = path.join(challengePackagePath, "solution", "fixed");
  if (!fs.existsSync(starter)) return issues;
  const untouched = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-operation-starter-"));
  const reference = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-operation-reference-"));
  try {
    copyTree(starter, untouched);
    const before = await runChallengeValidator({ manifest, challengePackagePath, workspacePath: untouched });
    if (isValidationSuccess(before)) report("mission-passes-untouched", "validator passes the untouched starter");
    if (fs.existsSync(fixed)) {
      copyTree(starter, reference);
      copyTree(fixed, reference);
      const after = await runChallengeValidator({ manifest, challengePackagePath, workspacePath: reference });
      if (!isValidationSuccess(after)) report("mission-solution-fails", `reference overlay returned ${after.finalDecision}`);
      const lab = await runChallengeLabTests({ manifest, challengePackagePath, workspacePath: reference });
      const cases = lab.kind === "ok" ? lab.result.cases : [];
      const malicious = cases.filter(entry => entry.kind === "malicious").length;
      const legitimate = cases.filter(entry => entry.kind === "legitimate").length;
      if (malicious < 3 || legitimate < 1) {
        report("mission-lab-cases-insufficient", `expected at least 3 malicious and 1 legitimate case, found ${malicious} and ${legitimate}`);
      }
    }
    return issues;
  } finally {
    fs.rmSync(untouched, { recursive: true, force: true });
    fs.rmSync(reference, { recursive: true, force: true });
  }
}

export async function checkMissionPackage(manifest: ChallengeManifest, challengePackagePath: string) {
  const issues = await checkMissionStarter(manifest, challengePackagePath);
  if (manifest.operation) {
    const files = checkOperationFiles(manifest.operation, challengePackagePath, manifest.id);
    if (files.some(issue => issue.code === "missing-challenge-package")) return files;
    return [...files, ...await checkOperationValidation(manifest, challengePackagePath)];
  }
  if (manifest.format !== "mission") return issues;

  function report(code: string, detail: string) {
    issues.push({ code, message: `${manifest.id}: ${detail}` });
  }

  if (manifest.hunt) {
    const files = fs.readdirSync(challengePackagePath, { recursive: true, withFileTypes: true })
      .filter(entry => entry.isFile()).map(entry => path.join(entry.parentPath, entry.name));
    const names = new Set(files.map(file => path.relative(challengePackagePath, file).split(path.sep).join("/")));
    if (!names.has(manifest.hunt.harness)) report("hunt-harness-missing", "Discovery harness is missing.");
    if (!names.has(manifest.hunt.referenceInput)) report("hunt-reference-input-missing", "Reference input is missing.");
    if (files.some(file => /CTF\{[0-9a-f]{32}\}/.test(fs.readFileSync(file, "latin1")))) {
      report("hunt-token-literal", "Package contains a literal discovery token.");
    }
    if (names.has(manifest.hunt.harness) && names.has(manifest.hunt.referenceInput)) {
      checkDiscoveryReference(manifest, challengePackagePath, report);
    }
  }

  for (const n of [1, 2, 3]) {
    const file = `hints/${n}.md`;
    const hint = readMarkdown(path.join(challengePackagePath, file));
    if (!hint) report("mission-hint-missing", `${file} is missing or empty`);
    else if (!hint.includes("?")) report("mission-hint-not-question", `${file} must contain a question`);
  }
  if (!readMarkdown(path.join(challengePackagePath, "solution", "WRITEUP.md"))) {
    report("mission-writeup-missing", "solution/WRITEUP.md is missing or empty");
  }

  const starter = path.join(challengePackagePath, "starter");
  const fixed = path.join(challengePackagePath, "solution", "fixed");
  const hasFix = fs.statSync(fixed, { throwIfNoEntry: false })?.isDirectory();
  if (!hasFix) report("mission-solution-missing", "solution/fixed/ is missing");

  const workspacePath = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-mission-reference-"));
  const params = { manifest, challengePackagePath, workspacePath };
  try {
    if (fs.existsSync(starter)) copyTree(starter, workspacePath);
    if (hasFix) {
      try {
        copyTree(fixed, workspacePath);
        const validation = await runChallengeValidator(params);
        if (!isValidationSuccess(validation)) {
          report("mission-solution-fails", `reference overlay returned ${validation.finalDecision}`);
        }
      } catch (error) {
        report("mission-solution-fails", `could not validate reference overlay: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    const run = await runChallengeLabTests(params);
    const cases = run.kind === "ok" ? run.result.cases : [];
    const malicious = cases.filter(entry => entry.kind === "malicious").length;
    const legitimate = cases.filter(entry => entry.kind === "legitimate").length;
    if (malicious < 3 || legitimate < 1) {
      report("mission-lab-cases-insufficient", `expected at least 3 malicious and 1 legitimate case, found ${malicious} and ${legitimate}`);
    }
    return issues;
  } finally {
    fs.rmSync(workspacePath, { recursive: true, force: true });
  }
}
