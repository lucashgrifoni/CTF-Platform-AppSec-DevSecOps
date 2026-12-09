function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["race", "concurren", "double spend", "simultaneous"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the concurrent withdrawals that spent the balance twice." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["race", "check", "read", "toctou", "atomic"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the gap between reading the balance and writing it." });
  }
  if (!hasAny(bundle.remediationProposal, ["atomic", "lock", "queue", "serializ", "conditional update", "transaction"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must make the check and the debit atomic per account." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
