const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("egress")) findings.push({ code: "missing-keyword-egress", message: "Starter must mention 'egress' in the challenge context.", severity: "medium" });
  if (!readme.includes("control")) findings.push({ code: "missing-keyword-control", message: "Starter must mention 'control' in the challenge context.", severity: "medium" });
  if (!readme.includes("ssrf")) findings.push({ code: "missing-keyword-ssrf", message: "Starter must mention 'ssrf' in the challenge context.", severity: "medium" });
  if (!readme.includes("mitigation")) findings.push({ code: "missing-keyword-mitigation", message: "Starter must mention 'mitigation' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "k8s-container-11", check: "starter-readme-keywords" },
  };
};
