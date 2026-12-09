function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["idempotency", "retry", "double charge", "replay"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the duplicated charge." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["retry", "every call", "replay", "no key"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why retries created new charges." });
  }
  if (!hasAny(bundle.remediationProposal, ["idempotency-key", "store", "same response", "scope", "422"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must store results per user and key and replay them." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
