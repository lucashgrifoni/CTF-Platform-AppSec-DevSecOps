function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["bola", "object level", "object-level", "id enumeration", "order-2"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must mention BOLA and/or demonstration of unauthorized access via orderId.",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.rootCauseExplanation, ["ownership", "authoriz", "order.userid", "userId", "no check"])) {
    findings.push({
      code: "root-cause-not-aligned",
      message: "Root cause must explain the missing ownership check (object-level authorization).",
      severity: "high",
    });
  }

  if (!hasAny(bundle.remediationProposal, ["check", "ownership", "authorization", "deny", "server-side"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must propose server-side ownership validation (deny-by-default).",
      severity: "high",
    });
  }

  if (!hasAny(bundle.hardeningProposal, ["test", "regression", "logging", "rate", "alert"])) {
    findings.push({
      code: "hardening-not-aligned",
      message: "Hardening must mention anti-regression tests and/or abuse monitoring/alerting.",
      severity: "low",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };

