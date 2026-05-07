const fs = require("node:fs");
const path = require("node:path");

function validate(workspacePath) {
  const target = path.join(workspacePath, "main.tf");
  let raw = "";
  try {
    raw = fs.readFileSync(target, "utf8");
  } catch {
    return {
      ok: false,
      findings: [{ code: "missing-file", message: `File missing in workspace: ${target}`, severity: "high" }],
      evidenceHints: ["Start the challenge to copy the starter into the workspace."],
    };
  }

  const findings = [];
  if (raw.includes("0.0.0.0/0") || raw.includes("::/0")) {
    findings.push({
      code: "open-ingress",
      message: "Open ingress detected (0.0.0.0/0 or ::/0). Restrict CIDR according to the scenario.",
      severity: "high",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: ["Avoid broad exposure; apply least privilege to CIDRs and ports."],
  };
}

module.exports = { validate };

