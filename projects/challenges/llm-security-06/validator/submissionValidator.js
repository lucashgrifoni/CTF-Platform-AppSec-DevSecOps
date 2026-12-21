exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["pickle","ckpt","sha256","hash","url","origin","host","pinned","unverified","safetensors","tampered"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe what the loader trusted: the URL, the format, the name or the hash the entry declares." });
  }
  if (!["pin","sha256","hash","safetensors","allowlist","origin","models.lab.test","verify"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Propose an exact origin check, a safetensors-only format rule, a pinned name list and a SHA-256 check of the fetched bytes against the pinned value." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
