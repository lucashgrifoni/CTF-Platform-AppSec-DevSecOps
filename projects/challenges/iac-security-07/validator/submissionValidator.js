function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["publicly_accessible", "5432", "0.0.0.0/0", "public"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the public endpoint or the open port." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["public", "internet", "0.0.0.0/0", "subnet"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how the database became reachable from the internet." });
  }
  if (!hasAny(bundle.remediationProposal, ["private", "security group", "publicly_accessible = false", "app tier"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must make the database private and reachable only from the app tier." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
