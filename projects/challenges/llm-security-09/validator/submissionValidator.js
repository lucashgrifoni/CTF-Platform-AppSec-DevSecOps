exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["hallucinat","made up","invented","typosquat","slopsquat","registry","has(","exists","registered"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe why existing in the registry was not a reason to install the package." });
  }
  if (!["allowlist","approved","exact version","pinned","review","needsreview","human"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Propose an exact allowlist of names and versions, with every other suggestion refused and sent for human review." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
