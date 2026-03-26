const fs = require("node:fs/promises");
const path = require("node:path");

async function safeRead(filePath) {
  try {
    return await fs.readFile(filePath, "utf8");
  } catch {
    return "";
  }
}

module.exports.validate = async function validate(workspacePath) {
  const readme = await safeRead(path.join(workspacePath || "", "starter", "README.md"));
  const findings = [];

  if (!readme.toLowerCase().includes("session fixation")) {
    findings.push({
      code: "missing-session-fixation-guidance",
      message: "Starter deve explicar o risco de session fixation após autenticação.",
      severity: "high",
    });
  }

  if (!readme.toLowerCase().includes("rotate")) {
    findings.push({
      code: "missing-session-rotation-guidance",
      message: "Starter deve orientar rotação de session id no login.",
      severity: "high",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Documente como a sessão antiga deixa de ser válida após autenticação."] : [],
    details: { challengeId: "identity-session-02", check: "starter-readme-guidance" },
  };
};
