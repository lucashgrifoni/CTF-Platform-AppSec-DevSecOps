const fs = require("node:fs/promises");
const path = require("node:path");

async function safeRead(filePath) {
  try {
    return await fs.readFile(filePath, "utf8");
  } catch {
    return "";
  }
}

module.exports.validate = async function validate(workspacePath) {
  const readme = await safeRead(path.join(workspacePath || "",  "README.md"));
  const findings = [];

  if (!readme.toLowerCase().includes("dependency")) {
    findings.push({
      code: "missing-dependency-guidance",
      message: "Starter must guide on the risk of vulnerable dependencies in the pipeline.",
      severity: "medium",
    });
  }
  if (!readme.toLowerCase().includes("gate")) {
    findings.push({
      code: "missing-gate-guidance",
      message: "Starter must guide on a proportional CI gate for critical findings.",
      severity: "medium",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Describe blocking criteria and controlled exception in the pipeline."] : [],
    details: { challengeId: "cicd-security-03", check: "starter-readme-guidance" },
  };
};
