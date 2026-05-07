const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("third")) findings.push({ code: "missing-keyword-third", message: "Starter must mention 'third' in the challenge context.", severity: "medium" });
  if (!readme.includes("party")) findings.push({ code: "missing-keyword-party", message: "Starter must mention 'party' in the challenge context.", severity: "medium" });
  if (!readme.includes("code")) findings.push({ code: "missing-keyword-code", message: "Starter must mention 'code' in the challenge context.", severity: "medium" });
  if (!readme.includes("review")) findings.push({ code: "missing-keyword-review", message: "Starter must mention 'review' in the challenge context.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter must mention 'baseline' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "supply-chain-11", check: "starter-readme-keywords" },
  };
};
