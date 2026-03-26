const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = await safeRead(path.join(workspacePath || "", "starter", "README.md"));
  const findings = [];
  if (!readme.toLowerCase().includes("workflow")) findings.push({ code: "missing-workflow-guidance", message: "Starter deve cobrir bypass de workflow.", severity: "high" });
  if (!readme.toLowerCase().includes("state machine")) findings.push({ code: "missing-state-machine-guidance", message: "Starter deve citar state machine server-side.", severity: "high" });
  return { ok: findings.length === 0, findings, evidenceHints: findings.length ? ["Descreva pré-condições obrigatórias de cada etapa."] : [], details: { challengeId: "business-logic-03" } };
};
