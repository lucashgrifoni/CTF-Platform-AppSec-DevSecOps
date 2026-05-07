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
  const readme = await safeRead(path.join(workspacePath || "",  "README.md"));
  const findings = [];

  if (!readme.toLowerCase().includes("session fixation")) {
    findings.push({
      code: "missing-session-fixation-guidance",
      message: "Starter must explain the risk of session fixation after authentication.",
      severity: "high",
    });
  }

  if (!readme.toLowerCase().includes("rotate")) {
    findings.push({
      code: "missing-session-rotation-guidance",
      message: "Starter must guide on session id rotation at login.",
      severity: "high",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Document how the old session becomes invalid after authentication."] : [],
    details: { challengeId: "identity-session-02", check: "starter-readme-guidance" },
  };
};
