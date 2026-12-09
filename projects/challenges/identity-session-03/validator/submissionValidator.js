function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["jwt", "alg", "none", "exp"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the token that should have been rejected." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["alg", "none", "header", "claims", "exp"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the trusted algorithm or the unchecked claims." });
  }
  if (!hasAny(bundle.remediationProposal, ["hs256", "pin", "exp", "aud", "iss"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must pin the algorithm and validate the claims." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
