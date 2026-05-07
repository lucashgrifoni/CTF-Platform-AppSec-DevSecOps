const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("ssrf")) findings.push({ code: "missing-keyword-ssrf", message: "Starter must mention 'ssrf' in the challenge context.", severity: "medium" });
  if (!readme.includes("allowlist")) findings.push({ code: "missing-keyword-allowlist", message: "Starter must mention 'allowlist' in the challenge context.", severity: "medium" });
  if (!readme.includes("dns")) findings.push({ code: "missing-keyword-dns", message: "Starter must mention 'dns' in the challenge context.", severity: "medium" });
  if (!readme.includes("hardening")) findings.push({ code: "missing-keyword-hardening", message: "Starter must mention 'hardening' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "web-monolith-04", check: "starter-readme-keywords" },
  };
};
