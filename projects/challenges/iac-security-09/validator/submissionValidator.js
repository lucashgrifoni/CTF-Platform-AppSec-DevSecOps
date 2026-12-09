function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["policy", "plan", "rule", "gate"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the misconfiguration the gate let through." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["single rule", "exact", "only public-read", "missing rule"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the gate missed most misconfigurations." });
  }
  if (!hasAny(bundle.remediationProposal, ["rule", "plan", "policy-as-code", "opa", "checkov", "gate"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must add rules over the plan and block before apply." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
