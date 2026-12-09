function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["rate limit", "x-forwarded-for", "429", "bypass"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention how the scraper bypassed the limit." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["x-forwarded-for", "header", "client-controlled", "spoof"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the header cannot identify clients." });
  }
  if (!hasAny(bundle.remediationProposal, ["trusted proxy", "remoteaddress", "api key", "retry-after", "last entry"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must key on the API key or the real address and return Retry-After." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
