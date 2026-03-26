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

  if (!readme.toLowerCase().includes("coupon")) {
    findings.push({
      code: "missing-coupon-abuse-guidance",
      message: "Starter deve explicar abuso de coupon stacking e impacto em regra de negócio.",
      severity: "medium",
    });
  }
  if (!readme.toLowerCase().includes("rule")) {
    findings.push({
      code: "missing-business-rule-guidance",
      message: "Starter deve orientar regra de negócio para limitar combinação de descontos.",
      severity: "medium",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Descreva limite de desconto e condição de bloqueio da regra de negócio."] : [],
    details: { challengeId: "business-logic-02", check: "starter-readme-guidance" },
  };
};
