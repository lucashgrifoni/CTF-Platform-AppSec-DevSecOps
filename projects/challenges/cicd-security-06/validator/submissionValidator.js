function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["sast", "exclude", "src/**", "disabled"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the exclusion or disabled rule that hid real findings." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["exclude", "src", "disabled", "noise"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how noise reduction turned off the scanner." });
  }
  if (!hasAny(bundle.remediationProposal, ["fixtures", "vendor", "rules enabled", "baseline", "error"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must exclude only noisy paths and keep security rules on." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
