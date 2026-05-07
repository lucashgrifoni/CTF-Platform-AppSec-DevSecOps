const fs = require("node:fs");
const path = require("node:path");

function validate(workspacePath) {
  const target = path.join(workspacePath, "lib", "orders.js");
  let raw = "";
  try {
    raw = fs.readFileSync(target, "utf8");
  } catch {
    return {
      ok: false,
      findings: [
        { code: "missing-file", message: `File missing in workspace: ${target}`, severity: "high" },
      ],
      evidenceHints: ["Start the challenge to copy the starter into the workspace."],
    };
  }

  const findings = [];
  const hasInsecureToggle = /ALLOW_INSECURE_BOLA\s*=\s*true/.test(raw);
  const hasOwnershipCheck = /order\.userId\s*!==\s*String\(\s*userId\s*\)/.test(raw) || /order\.userId\s*!==\s*userId/.test(raw);

  if (hasInsecureToggle) {
    findings.push({
      code: "insecure-toggle",
      message: "Insecure toggle ALLOW_INSECURE_BOLA is still active (true). Remove or disable it.",
      severity: "high",
    });
  }

  if (!hasOwnershipCheck) {
    findings.push({
      code: "missing-ownership-check",
      message: "Expected an ownership check (e.g., order.userId === userId) before returning the order.",
      severity: "high",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: [
      "BOLA is the absence of authorization at the object level (ownership).",
      "Avoid insecure debug toggles/bypasses in authorization paths.",
    ],
  };
}

module.exports = { validate };

