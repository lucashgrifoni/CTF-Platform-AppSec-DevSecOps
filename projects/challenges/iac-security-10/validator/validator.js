const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("tls")) findings.push({ code: "missing-keyword-tls", message: "Starter must mention 'tls' in the challenge context.", severity: "medium" });
  if (!readme.includes("config")) findings.push({ code: "missing-keyword-config", message: "Starter must mention 'config' in the challenge context.", severity: "medium" });
  if (!readme.includes("min")) findings.push({ code: "missing-keyword-min", message: "Starter must mention 'min' in the challenge context.", severity: "medium" });
  if (!readme.includes("version")) findings.push({ code: "missing-keyword-version", message: "Starter must mention 'version' in the challenge context.", severity: "medium" });
  if (!readme.includes("ciphers")) findings.push({ code: "missing-keyword-ciphers", message: "Starter must mention 'ciphers' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "iac-security-10", check: "starter-readme-keywords" },
  };
};
