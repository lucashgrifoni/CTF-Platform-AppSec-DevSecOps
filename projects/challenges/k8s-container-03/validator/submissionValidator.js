function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["clusterrole", "wildcard", "rbac", "*"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the wildcard ClusterRole or the cluster-wide binding." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["wildcard", "cluster-wide", "clusterrolebinding", "least privilege", "every"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the binding grants far more than the job needs." });
  }
  if (!hasAny(bundle.remediationProposal, ["role", "rolebinding", "namespace", "resourcenames", "least privilege"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must use a namespaced Role limited to the job's verbs and resources." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
