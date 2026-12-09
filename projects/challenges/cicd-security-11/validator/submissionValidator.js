function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["workflow", "pull_request_target", "injection", "pinned"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the workflow pattern the policy missed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["only write-all", "one rule", "missing check", "untrusted"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which patterns the policy did not cover." });
  }
  if (!hasAny(bundle.remediationProposal, ["env", "sha", "pin", "permissions", "zizmor", "actionlint"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must check injection, PR-target checkouts, pinning and permissions." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
