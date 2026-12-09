function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["prompt", "system message", "api key", "injection"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the secret or the injected instruction in the prompt." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["concatenat", "system", "secret in prompt", "untrusted"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why mixing secrets and user text in the system prompt failed." });
  }
  if (!hasAny(bundle.remediationProposal, ["user role", "no secrets", "separate", "length", "data, not instructions"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must separate roles, remove secrets and bound input." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
