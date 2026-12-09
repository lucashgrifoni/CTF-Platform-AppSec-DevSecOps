function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["cloudtrail", "trail", "audit", "region"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the events the trail missed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["region", "global", "validation", "disabled", "stopped"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which activity was not recorded or verifiable." });
  }
  if (!hasAny(bundle.remediationProposal, ["multi-region", "is_multi_region_trail", "log file validation", "kms", "global"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must enable a multi-region, validated, encrypted trail." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
