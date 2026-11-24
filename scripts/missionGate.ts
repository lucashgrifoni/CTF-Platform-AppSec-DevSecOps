import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { isValidationSuccess, type ChallengeManifest } from "@appsec/contracts";
import { runChallengeValidator, runDiscoveryHarness } from "@appsec/validation-runtime";
import { runChallengeLabTests } from "@appsec/lab-tests-runtime";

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
    fs.cpSync(starter, workspacePath, { recursive: true });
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
    fs.cpSync(starter, overlay, { recursive: true });
    fs.cpSync(fixed, overlay, { recursive: true });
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

export async function checkMissionPackage(manifest: ChallengeManifest, challengePackagePath: string) {
  const issues = await checkMissionStarter(manifest, challengePackagePath);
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
    if (fs.existsSync(starter)) fs.cpSync(starter, workspacePath, { recursive: true });
    if (hasFix) {
      try {
        fs.cpSync(fixed, workspacePath, { recursive: true });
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
