function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["redirect", "next", "//", "phishing"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the redirect that left the app." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["startswith", "protocol-relative", "backslash", "browser"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why string prefixes do not match browser behavior." });
  }
  if (!hasAny(bundle.remediationProposal, ["parse", "same origin", "path", "url"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must parse the value and require the app's origin." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
