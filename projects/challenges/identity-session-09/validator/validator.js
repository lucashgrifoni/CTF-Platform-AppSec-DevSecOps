const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("jwt")) findings.push({ code: "missing-keyword-jwt", message: "Starter must mention 'jwt' in the challenge context.", severity: "medium" });
  if (!readme.includes("storage")) findings.push({ code: "missing-keyword-storage", message: "Starter must mention 'storage' in the challenge context.", severity: "medium" });
  if (!readme.includes("avoid")) findings.push({ code: "missing-keyword-avoid", message: "Starter must mention 'avoid' in the challenge context.", severity: "medium" });
  if (!readme.includes("localstorage")) findings.push({ code: "missing-keyword-localstorage", message: "Starter must mention 'localstorage' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "identity-session-09", check: "starter-readme-keywords" },
  };
};
