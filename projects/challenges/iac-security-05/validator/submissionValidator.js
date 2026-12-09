function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["drift", "console", "manual", "terraform"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the manual change the job missed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["nested", "top-level", "unmanaged", "missing", "shallow"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which differences the comparison skipped." });
  }
  if (!hasAny(bundle.remediationProposal, ["deep", "recursive", "unmanaged", "missing", "refresh-only"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must compare deeply and report missing and unmanaged resources." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
