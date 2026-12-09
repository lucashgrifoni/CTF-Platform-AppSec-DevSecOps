function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["ai", "hallucinat", "finding", "triage"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the hallucinated or unexplained finding." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["unchecked", "hallucinat", "trusted", "no evidence"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why unverified model output is a problem." });
  }
  if (!hasAny(bundle.remediationProposal, ["ground", "snippet", "line", "rationale", "human"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must ground findings in the code and require a rationale." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
