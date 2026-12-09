function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["tool call", "prompt injection", "agent", "exfiltrat"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the injected tool call the gate allowed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["trusted", "model output", "startswith", "always allowed"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why model-proposed calls were trusted." });
  }
  if (!hasAny(bundle.remediationProposal, ["allowlist", "workspace", "human approval", "path.relative"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must confine paths, allowlist hosts and require approval for risky commands." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
