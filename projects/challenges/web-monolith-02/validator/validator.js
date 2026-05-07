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
  const target = await safeRead(path.join(workspacePath || "",  "README.md"));
  const findings = [];

  if (!target.toLowerCase().includes("encoding")) {
    findings.push({
      code: "missing-context-output-encoding",
      message: "Starter README must guide context-aware encoding to reduce XSS/reflected injection.",
      severity: "medium",
    });
  }

  if (!target.toLowerCase().includes("template")) {
    findings.push({
      code: "missing-template-safety-guidance",
      message: "Starter README must mention safe templating practices (escape by default).",
      severity: "low",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length
      ? ["Describe which output context requires encoding and which escape mechanism should be applied."]
      : [],
    details: {
      challengeId: "web-monolith-02",
      check: "starter-readme-guidance",
    },
  };
};
