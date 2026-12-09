function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["threat", "logging requirement", "event", "investigat"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the threats the logs could not support." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["debug", "no event", "missing field", "not derived"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the logs did not cover the threat model." });
  }
  if (!hasAny(bundle.remediationProposal, ["threat model", "event", "field", "requestid", "no secrets"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must derive events and fields from each threat." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
