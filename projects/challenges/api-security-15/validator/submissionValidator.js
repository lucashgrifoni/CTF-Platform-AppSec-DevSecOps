function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["redos", "backtracking", "nested quantifier", "regular expression"])) {
    findings.push({ code: "missing-evidence-topic", message: "Evidence must show the input that made the check run for a long time and why.", severity: "medium" });
  }
  if (!hasAny(bundle.remediationProposal, ["linear", "length limit", "nested", "re2"])) {
    findings.push({ code: "remediation-not-aligned", message: "Remediation must remove nested quantifiers and limit input length before matching.", severity: "high" });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
