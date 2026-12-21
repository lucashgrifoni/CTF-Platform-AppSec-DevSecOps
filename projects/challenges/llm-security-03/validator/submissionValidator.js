exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["any document","any page","unapproved","origin","manifest","sha256","hash","provenance","poison","injection","tamper"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe which pages the current ingestion accepted and how a planted or edited page reaches the model." });
  }
  if (!["allowlist","docs.lab.test","wiki.lab.test","manifest","sha256","hash","canonical","origin","refuse"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain which origins, manifest entries and hashes the corrected ingestion accepts, and what it stores with each entry." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
