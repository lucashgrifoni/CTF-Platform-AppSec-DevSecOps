function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["sha256sums", "artifact", "checksum", "tamper"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the tampered artifact that passed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["inside the artifact", "same artifact", "rewrite", "unlisted"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why a list inside the artifact proves nothing." });
  }
  if (!hasAny(bundle.remediationProposal, ["job output", "build digest", "separate channel", "every file"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must anchor the list to the build digest and check every file." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
