function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["token", "service account", "serviceaccount", "automount"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the mounted API token or the default service account." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["token", "default", "automount", "api"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why every pod received an API token it never uses." });
  }
  if (!hasAny(bundle.remediationProposal, ["automountserviceaccounttoken", "automount", "dedicated", "service account"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must use a dedicated account and turn off token automounting." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
