function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["certutil", "rule", "false positive", "detection"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the noisy rule or the missed variant." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["broad", "single word", "contains certutil", "false positive", "noise"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the rule was too broad." });
  }
  if (!hasAny(bundle.remediationProposal, ["image", "urlcache", "url", "test", "negative sample"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must narrow the rule and test it with positive and negative samples." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
