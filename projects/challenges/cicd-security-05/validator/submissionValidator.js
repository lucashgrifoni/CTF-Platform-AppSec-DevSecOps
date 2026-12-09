function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["self-hosted", "runner", "pull request", "production network"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention untrusted code on the self-hosted runner." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["self-hosted", "pull request", "persistent", "untrusted"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why PR code on that runner reaches production." });
  }
  if (!hasAny(bundle.remediationProposal, ["github-hosted", "ephemeral", "permissions", "egress", "environment"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must isolate PR jobs, scope the token and restrict egress." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
