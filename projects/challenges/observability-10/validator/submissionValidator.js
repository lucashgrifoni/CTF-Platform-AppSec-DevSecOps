function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["timeline", "time zone", "timestamp", "order"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the wrong event order." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["string", "text", "time zone", "offset", "format"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why sorting raw timestamps gave the wrong order." });
  }
  if (!hasAny(bundle.remediationProposal, ["utc", "normaliz", "epoch", "iso 8601", "parse"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must convert every timestamp to UTC before sorting." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
