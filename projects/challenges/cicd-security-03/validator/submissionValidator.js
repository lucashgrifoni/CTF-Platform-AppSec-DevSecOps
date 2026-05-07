function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["dependency", "scan", "cve", "pipeline"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must mention dependency scan and CVE risk in the pipeline.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["gate", "threshold", "ci", "policy"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must propose a CI gate with an explicit threshold and policy.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
