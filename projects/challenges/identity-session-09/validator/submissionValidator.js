function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["localstorage", "token", "cookie", "xss"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the token readable by scripts." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["localstorage", "javascript", "script", "readable", "xss"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why script-readable tokens are dangerous." });
  }
  if (!hasAny(bundle.remediationProposal, ["httponly", "secure", "samesite", "__host-"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must use an HttpOnly, Secure, SameSite __Host- cookie." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
