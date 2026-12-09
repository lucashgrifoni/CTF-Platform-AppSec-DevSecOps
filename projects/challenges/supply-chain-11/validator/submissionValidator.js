function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["diff", "vendored", "process.env", "update"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the risky change the review missed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["only eval", "one pattern", "capabilit", "missed"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why looking for eval alone misses malicious updates." });
  }
  if (!hasAny(bundle.remediationProposal, ["network", "child_process", "env", "obfuscat", "install"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must flag the capabilities malicious updates use." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
