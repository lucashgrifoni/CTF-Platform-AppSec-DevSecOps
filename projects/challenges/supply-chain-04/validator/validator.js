const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("provenance")) findings.push({ code: "missing-keyword-provenance", message: "Starter must mention 'provenance' in the challenge context.", severity: "medium" });
  if (!readme.includes("build")) findings.push({ code: "missing-keyword-build", message: "Starter must mention 'build' in the challenge context.", severity: "medium" });
  if (!readme.includes("attestation")) findings.push({ code: "missing-keyword-attestation", message: "Starter must mention 'attestation' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "supply-chain-04", check: "starter-readme-keywords" },
  };
};
