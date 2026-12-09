function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["cache", "header", "x-powered-by", "no-store"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the cached personal data or missing headers." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["cache", "no cache-control", "sniff", "banner"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why responses were cached or sniffed." });
  }
  if (!hasAny(bundle.remediationProposal, ["no-store", "nosniff", "content-security-policy", "hsts"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must set no-store, nosniff, CSP and HSTS." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
