function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["privileged", "hostpath", "hostpid", "hostnetwork"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the privileged mode, hostPath or host namespaces." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["node", "host", "escape", "privileged"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how the settings give the container control of the node." });
  }
  if (!hasAny(bundle.remediationProposal, ["restricted", "hostpath", "privileged: false", "allowprivilegeescalation", "pod security"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must remove host access and privileged mode." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
