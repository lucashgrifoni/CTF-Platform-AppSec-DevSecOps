function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["reproducible", "digest", "timestamp", "build"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention why two builds of the same commit differ." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["timestamp", "time", "user", "absolute path", "order"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which values made the builds differ." });
  }
  if (!hasAny(bundle.remediationProposal, ["source_date_epoch", "sort", "relative", "deterministic"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must remove time, user, path and order differences." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
