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

  if (!readme.toLowerCase().includes("mass assignment")) {
    findings.push({
      code: "missing-mass-assignment-guidance",
      message: "Starter must guide on the risk of mass assignment and impact on sensitive fields.",
      severity: "medium",
    });
  }

  if (!readme.toLowerCase().includes("schema")) {
    findings.push({
      code: "missing-schema-validation-guidance",
      message: "Starter must guide on schema validation and field allowlist.",
      severity: "high",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Describe the allowed fields and which must be denied by default."] : [],
    details: { challengeId: "api-security-02", check: "starter-readme-guidance" },
  };
};
