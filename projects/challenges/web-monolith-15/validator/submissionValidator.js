function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["template injection", "ssti", "placeholder", "template source"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must explain how the display name became part of the template source.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["fixed template", "context", "data", "allowlist"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must keep the template fixed, pass user text as data, and limit the context.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
