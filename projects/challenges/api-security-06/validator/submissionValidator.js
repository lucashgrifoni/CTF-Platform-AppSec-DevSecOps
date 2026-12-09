function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["passwordhash", "exposure", "mfasecret", "response"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the sensitive fields in the response." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["whole", "row", "front end", "filter", "client"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why returning the whole object exposed data." });
  }
  if (!hasAny(bundle.remediationProposal, ["allowlist", "per audience", "pick", "serializ"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must serialize with allowlists per audience." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
