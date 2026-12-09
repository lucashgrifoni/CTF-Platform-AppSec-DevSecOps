function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["kubelet", "anonymous", "alwaysallow", "apiserver"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the anonymous or AlwaysAllow settings." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["anonymous", "alwaysallow", "unauthenticated", "10255"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how unauthenticated requests could control the cluster." });
  }
  if (!hasAny(bundle.remediationProposal, ["rbac", "webhook", "noderestriction", "audit", "cis"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must apply authentication, RBAC, NodeRestriction and auditing." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
