function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["dual control", "approval", "four eyes", "approve"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention how one admin bypassed the approval." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["self", "same admin", "preapproved", "approver"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how the requester could approve their own action." });
  }
  if (!hasAny(bundle.remediationProposal, ["different admin", "second approver", "expire", "once", "state"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must require a different admin's fresh approval and single execution." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
