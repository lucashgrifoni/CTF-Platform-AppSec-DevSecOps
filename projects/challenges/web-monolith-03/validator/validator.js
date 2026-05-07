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
  if (!readme.toLowerCase().includes("xss")) findings.push({ code: "missing-xss-guidance", message: "Starter must mention a reflected XSS scenario.", severity: "high" });
  if (!readme.toLowerCase().includes("regression")) findings.push({ code: "missing-regression-guidance", message: "Starter must include guidance on anti-XSS regression tests.", severity: "medium" });
  return { ok: findings.length === 0, findings, evidenceHints: findings.length ? ["Describe the test payload and the applied mitigation."] : [], details: { challengeId: "web-monolith-03" } };
};
