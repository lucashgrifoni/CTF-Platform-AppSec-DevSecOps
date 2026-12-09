function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["__initial_state__", "ssr", "session", "</script>"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the leaked state or the script breakout." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["whole state", "json.stringify", "</script>", "secret"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the full-state embedding or the missing escaping." });
  }
  if (!hasAny(bundle.remediationProposal, ["public", "allowlist", "escape", "\\u003c"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must embed only public fields and escape for the script context." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
