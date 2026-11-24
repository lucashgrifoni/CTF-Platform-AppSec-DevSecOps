import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { isValidationSuccess, type ChallengeManifest } from "@appsec/contracts";
import { runChallengeValidator } from "@appsec/validation-runtime";
import { runChallengeLabTests } from "@appsec/lab-tests-runtime";

// The next step migrates these five packages and removes this exemption.
export const missionsPendingTemplate: ReadonlySet<string> = new Set([
  "fix-path-traversal-01", "api-security-01", "cicd-security-02", "iac-security-02", "k8s-container-01",
]);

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

function readMarkdown(file: string): string {
  return fs.statSync(file, { throwIfNoEntry: false })?.isFile() ? fs.readFileSync(file, "utf8").trim() : "";
}

export async function checkMissionPackage(manifest: ChallengeManifest, challengePackagePath: string) {
  const issues = await checkMissionStarter(manifest, challengePackagePath);
  if (manifest.format !== "mission" || missionsPendingTemplate.has(manifest.id)) return issues;

  function report(code: string, detail: string) {
    issues.push({ code, message: `${manifest.id}: ${detail}` });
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
