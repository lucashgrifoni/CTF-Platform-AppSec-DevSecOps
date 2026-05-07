import fs from "node:fs/promises";
import path from "node:path";

import type { ChallengeManifest, MasterChallengeMatrix } from "@appsec/contracts";

import { getProjectsDir, getChallengePackagePath } from "../infrastructure/repo/repoPaths";

async function exists(p: string): Promise<boolean> {
  try {
    await fs.stat(p);
    return true;
  } catch (e: unknown) {
    if ((e as { code?: string } | null | undefined)?.code === "ENOENT") return false;
    throw e;
  }
}

function starterReadme(manifest: ChallengeManifest): string {
  return `# ${manifest.title}

This challenge is **scaffolded** (status=\`${manifest.status}\`) and does not yet have a complete implementation.

## What exists now

- Minimal starter to allow \`ctf challenge start\`.
- Placeholder validator that returns a \`not-implemented\` finding.

## Next steps (when implemented)

- Add the lab code under \`starter/\`
- Implement \`validator/validator.js\` and/or policies/tests
`;
}

function validatorPlaceholder(manifest: ChallengeManifest): string {
  return `module.exports.validate = async function validate(_workspacePath) {
  return {
    ok: false,
    findings: [
      {
        code: "not-implemented",
        message: "Challenge scaffolded: implementation not yet available.",
        severity: "${manifest.severity}",
      },
    ],
    evidenceHints: [
      "This challenge is still a placeholder (draft).",
      "When implemented, this validator should produce pedagogical and deterministic findings.",
    ],
    details: {
      challengeId: "${manifest.id}",
      status: "${manifest.status}",
    },
  };
};
`;
}

async function ensureChallengePackage(manifest: ChallengeManifest): Promise<void> {
  const pkgPath = getChallengePackagePath(manifest.id);
  const starterDir = path.join(pkgPath, "starter");
  const validatorDir = path.join(pkgPath, "validator");
  const labTestsDir = path.join(pkgPath, "lab-tests");

  if (!(await exists(pkgPath))) await fs.mkdir(pkgPath, { recursive: true });
  if (!(await exists(starterDir))) await fs.mkdir(starterDir, { recursive: true });
  if (!(await exists(validatorDir))) await fs.mkdir(validatorDir, { recursive: true });
  if (!(await exists(labTestsDir))) await fs.mkdir(labTestsDir, { recursive: true });

  const challengeJsonPath = path.join(pkgPath, "challenge.json");
  if (!(await exists(challengeJsonPath))) {
    await fs.writeFile(challengeJsonPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  }

  const starterReadmePath = path.join(starterDir, "README.md");
  if (!(await exists(starterReadmePath))) {
    await fs.writeFile(starterReadmePath, starterReadme(manifest), "utf8");
  }

  const validatorEntry = manifest.validator?.entry ?? "validator.js";
  const validatorPath = path.join(validatorDir, validatorEntry);
  if (!(await exists(validatorPath))) {
    await fs.writeFile(validatorPath, validatorPlaceholder(manifest), "utf8");
  }
}

async function ensureProjectDocs(project: MasterChallengeMatrix["projects"][number]): Promise<void> {
  const root = path.join(getProjectsDir(), "official-projects", project.id);
  await fs.mkdir(root, { recursive: true });

  const challengeIndexLines = project.challengeIds.map((id) => `- \`${id}\``).join("\n");
  const files: Array<{ name: string; contents: string }> = [
    { name: "README.md", contents: `# ${project.title}\n\n${project.description ?? ""}\n` },
    { name: "LEARNING_OBJECTIVES.md", contents: `# Learning objectives\n\n- (scaffold)\n` },
    { name: "ARCHITECTURE.md", contents: `# Architecture\n\n- (scaffold)\n` },
    {
      name: "CHALLENGE_INDEX.md",
      contents: `# Challenge index\n\n${challengeIndexLines}\n`,
    },
    { name: "HINTS.md", contents: `# Hints\n\n- (scaffold)\n` },
    { name: "REMEDIATION_CHECKLIST.md", contents: `# Remediation checklist\n\n- (scaffold)\n` },
    { name: "VALIDATION_NOTES.md", contents: `# Validation notes\n\n- (scaffold)\n` },
    { name: "FINDINGS_MATRIX.md", contents: `# Findings matrix\n\n- (scaffold)\n` },
    { name: "TAGS.md", contents: `# Tags\n\n- (scaffold)\n` },
    { name: "project.json", contents: `${JSON.stringify(project, null, 2)}\n` },
  ];

  for (const f of files) {
    const p = path.join(root, f.name);
    if (!(await exists(p))) await fs.writeFile(p, f.contents, "utf8");
  }
}

export async function ensureOfficialCatalogScaffold(params: { matrix: MasterChallengeMatrix }): Promise<void> {
  const { matrix } = params;
  // Project folders/docs
  for (const p of matrix.projects) {
    await ensureProjectDocs(p);
  }
  // Challenge packages (starter + validator placeholder)
  for (const c of matrix.challenges) {
    // For published, a real package may already exist; here we only ensure missing minimums.
    await ensureChallengePackage(c);
  }
}

