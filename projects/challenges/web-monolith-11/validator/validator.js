const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("ssr")) findings.push({ code: "missing-keyword-ssr", message: "Starter must mention 'ssr' in the challenge context.", severity: "medium" });
  if (!readme.includes("templating")) findings.push({ code: "missing-keyword-templating", message: "Starter must mention 'templating' in the challenge context.", severity: "medium" });
  if (!readme.includes("protect")) findings.push({ code: "missing-keyword-protect", message: "Starter must mention 'protect' in the challenge context.", severity: "medium" });
  if (!readme.includes("against")) findings.push({ code: "missing-keyword-against", message: "Starter must mention 'against' in the challenge context.", severity: "medium" });
  if (!readme.includes("data")) findings.push({ code: "missing-keyword-data", message: "Starter must mention 'data' in the challenge context.", severity: "medium" });
  if (!readme.includes("leakage")) findings.push({ code: "missing-keyword-leakage", message: "Starter must mention 'leakage' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "web-monolith-11", check: "starter-readme-keywords" },
  };
};
