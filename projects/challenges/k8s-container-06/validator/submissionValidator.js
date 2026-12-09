function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["admission", "pod", "privileged", "root"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the unsafe pod the webhook admitted." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["only privileged", "one rule", "init container", "missing check"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which unsafe settings the webhook ignored." });
  }
  if (!hasAny(bundle.remediationProposal, ["runasnonroot", "allowprivilegeescalation", "registry", "pod security", "reject"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must reject unsafe settings in every container." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
