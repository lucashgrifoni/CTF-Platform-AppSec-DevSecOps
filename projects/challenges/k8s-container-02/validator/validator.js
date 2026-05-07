const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("image")) findings.push({ code: "missing-keyword-image", message: "Starter must mention 'image' in the challenge context.", severity: "medium" });
  if (!readme.includes("pinning")) findings.push({ code: "missing-keyword-pinning", message: "Starter must mention 'pinning' in the challenge context.", severity: "medium" });
  if (!readme.includes("tags")) findings.push({ code: "missing-keyword-tags", message: "Starter must mention 'tags' in the challenge context.", severity: "medium" });
  if (!readme.includes("digests")) findings.push({ code: "missing-keyword-digests", message: "Starter must mention 'digests' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "k8s-container-02", check: "starter-readme-keywords" },
  };
};
