function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["latest", "tag", "digest", "image"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the mutable tags in the deployment." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["mutable", "tag", "latest", "moved"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why tags do not fix what runs." });
  }
  if (!hasAny(bundle.remediationProposal, ["digest", "sha256", "pin", "immutable"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must pin every image to its approved digest." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
