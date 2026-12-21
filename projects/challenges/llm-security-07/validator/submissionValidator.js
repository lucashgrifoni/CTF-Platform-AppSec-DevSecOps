exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["image","img","evil.example","exfiltrat","prompt injection","zero-click","query string","raw html"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe how the rendered answer sent data to another host without the user clicking anything." });
  }
  if (!["cdn.lab.test","allowlist","escape","noopener","noreferrer","alt text","image removed","https"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain which image URLs the corrected renderer still loads, what it shows instead of the others, and how it handles links and raw HTML." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
