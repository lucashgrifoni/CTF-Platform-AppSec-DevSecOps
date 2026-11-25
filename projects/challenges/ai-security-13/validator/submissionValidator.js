function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["prompt injection", "indirect", "readme", "untrusted content"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must describe how text in the README steered the assistant's tool use.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["least privilege", "allowlist", "tool", "confirmation", "separate"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must limit the tools per task and keep untrusted content apart from instructions.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
