function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["denied", "authz", "siem", "token"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the denial events or the leaked session token." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["token", "free text", "stringify", "no alert", "unstructured"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain what the denial message leaked or missed." });
  }
  if (!hasAny(bundle.remediationProposal, ["structured", "alert", "window", "burst", "userid"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must emit structured events and one alert per burst." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
