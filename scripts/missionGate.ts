import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { isValidationSuccess, type ChallengeManifest } from "@appsec/contracts";
import { runChallengeValidator } from "@appsec/validation-runtime";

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
