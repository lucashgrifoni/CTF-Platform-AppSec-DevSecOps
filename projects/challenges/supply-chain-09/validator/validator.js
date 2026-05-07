const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("license")) findings.push({ code: "missing-keyword-license", message: "Starter must mention 'license' in the challenge context.", severity: "medium" });
  if (!readme.includes("policy")) findings.push({ code: "missing-keyword-policy", message: "Starter must mention 'policy' in the challenge context.", severity: "medium" });
  if (!readme.includes("allow")) findings.push({ code: "missing-keyword-allow", message: "Starter must mention 'allow' in the challenge context.", severity: "medium" });
  if (!readme.includes("deny")) findings.push({ code: "missing-keyword-deny", message: "Starter must mention 'deny' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "supply-chain-09", check: "starter-readme-keywords" },
  };
};
