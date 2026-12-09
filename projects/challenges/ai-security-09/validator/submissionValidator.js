function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["pull_request_target", "agent", "prompt injection", "auto-merge"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention how a pull request could steer the agent." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["pull_request_target", "untrusted", "write-all", "admin token", "auto-merge"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the combination of untrusted input, secrets and write access." });
  }
  if (!hasAny(bundle.remediationProposal, ["pull_request", "comment-only", "permissions", "env", "advisory"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must isolate the agent and make its output advisory." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
