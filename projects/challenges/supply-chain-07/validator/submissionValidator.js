function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["registry", "publish", "anonymous", "verdaccio"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the open publish or read rules." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["$anonymous", "$all", "proxy", "uplink", "0.0.0.0"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain who could publish or read and why." });
  }
  if (!hasAny(bundle.remediationProposal, ["ci-publisher", "$authenticated", "no proxy", "localhost", "scope"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must restrict publishing, require authentication and remove the scope uplink." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
