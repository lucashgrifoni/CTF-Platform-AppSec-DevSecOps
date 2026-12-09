function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["step", "skip", "confirm", "workflow"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention a skipped or out-of-order checkout step." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["state", "order", "transition", "skip"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why advance() accepted steps out of order." });
  }
  if (!hasAny(bundle.remediationProposal, ["state machine", "transition", "current state", "server-side", "allow"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must enforce the allowed transitions and the payment conditions." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
