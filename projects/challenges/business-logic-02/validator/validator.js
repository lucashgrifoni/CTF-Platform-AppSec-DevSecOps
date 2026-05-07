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

  if (!readme.toLowerCase().includes("coupon")) {
    findings.push({
      code: "missing-coupon-abuse-guidance",
      message: "Starter must explain coupon stacking abuse and impact on a business rule.",
      severity: "medium",
    });
  }
  if (!readme.toLowerCase().includes("rule")) {
    findings.push({
      code: "missing-business-rule-guidance",
      message: "Starter must guide on a business rule to limit discount combinations.",
      severity: "medium",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Describe the discount limit and the blocking condition for the business rule."] : [],
    details: { challengeId: "business-logic-02", check: "starter-readme-guidance" },
  };
};
