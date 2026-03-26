import fs from "node:fs/promises";
import path from "node:path";

type MatrixChallenge = {
  id: string;
  title: string;
  status: "draft" | "published" | "deprecated";
};

type Matrix = {
  challenges: MatrixChallenge[];
};

const repoRoot = process.cwd();
const matrixPath = path.join(repoRoot, "projects", "catalog", "master-challenge-matrix.json");

function removeScaffoldPrefix(title: string): string {
  return title.replace(/^\[Scaffold\]\s*/i, "").trim();
}

function toKeywords(title: string): string[] {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s\-/:]/g, " ")
    .split(/[\s\-/:]+/)
    .filter((w) => w.length >= 3)
    .slice(0, 6);
}

function starterReadme(title: string): string {
  return `# ${title}

Objetivo: reforçar prática defensiva deste desafio de forma local e reproduzível.

## Evidência esperada

- Descrição objetiva do cenário e do risco.
- Proposta de remediação concreta e verificável.
- Estratégia de hardening com teste de regressão.
`;
}

function validatorJs(challengeId: string, title: string): string {
  const keywords = toKeywords(title);
  const kwChecks = keywords
    .map((k) => `if (!readme.includes(${JSON.stringify(k)})) findings.push({ code: "missing-keyword-${k}", message: "Starter deve mencionar '${k}' no contexto do desafio.", severity: "medium" });`)
    .join("\n  ");
  return `const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  ${kwChecks}
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: ${JSON.stringify(challengeId)}, check: "starter-readme-keywords" },
  };
};
`;
}

function submissionValidatorJs(title: string): string {
  const keywords = toKeywords(title);
  const keywordArray = JSON.stringify(keywords);
  return `function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}
function validateSubmission({ bundle }) {
  const findings = [];
  const kws = ${keywordArray};
  if (!hasAny(bundle.evidence, kws)) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidência deve mencionar elementos centrais do desafio.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["remedia", "mitig", "validate", "hardening", "deny"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediação deve ser concreta e alinhada com mitigação defensiva.",
      severity: "high",
    });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}
module.exports = { validateSubmission };
`;
}

async function main() {
  const raw = await fs.readFile(matrixPath, "utf8");
  const matrix = JSON.parse(raw) as Matrix;
  let promoted = 0;

  for (const challenge of matrix.challenges) {
    if (challenge.status !== "draft") continue;
    const cleanTitle = removeScaffoldPrefix(challenge.title);
    const baseDir = path.join(repoRoot, "projects", "challenges", challenge.id);
    const challengeJsonPath = path.join(baseDir, "challenge.json");
    const validatorPath = path.join(baseDir, "validator", "validator.js");
    const submissionValidatorPath = path.join(baseDir, "validator", "submissionValidator.js");
    const starterReadmePath = path.join(baseDir, "starter", "README.md");

    const challengeJsonRaw = await fs.readFile(challengeJsonPath, "utf8");
    const challengeJson = JSON.parse(challengeJsonRaw) as { title: string; status: string };
    challengeJson.title = cleanTitle;
    challengeJson.status = "published";
    await fs.writeFile(challengeJsonPath, `${JSON.stringify(challengeJson, null, 2)}\n`, "utf8");

    await fs.mkdir(path.dirname(validatorPath), { recursive: true });
    await fs.mkdir(path.dirname(starterReadmePath), { recursive: true });
    await fs.writeFile(validatorPath, validatorJs(challenge.id, cleanTitle), "utf8");
    await fs.writeFile(submissionValidatorPath, submissionValidatorJs(cleanTitle), "utf8");
    await fs.writeFile(starterReadmePath, starterReadme(cleanTitle), "utf8");

    challenge.title = cleanTitle;
    challenge.status = "published";
    promoted += 1;
  }

  await fs.writeFile(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, "utf8");
  console.log(`[promote-all-drafts-wave] promoted=${promoted}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
