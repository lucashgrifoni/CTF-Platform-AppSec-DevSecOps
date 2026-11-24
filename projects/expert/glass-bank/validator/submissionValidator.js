function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["chain", "stage", "link", "glass bank"])) {
    findings.push({ code: "missing-evidence-topic", message: "Evidence must walk through the chain of weaknesses stage by stage.", severity: "medium" });
  }
  if (!hasAny(bundle.remediationProposal, ["defense in depth", "each link", "every link", "all eight"])) {
    findings.push({ code: "remediation-not-aligned", message: "Remediation must close every link of the chain, not only the last one.", severity: "high" });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
