function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["alert", "page", "noise", "fatigue"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the noisy alerts." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["threshold", "noise", "duration", "every error"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the rules paged on normal noise." });
  }
  if (!hasAny(bundle.remediationProposal, ["threshold", "for", "duration", "ticket", "slo", "actionable"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must tune thresholds, durations and routing." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
