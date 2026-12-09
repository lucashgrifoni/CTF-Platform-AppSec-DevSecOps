function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["preinstall", "install script", "lifecycle", "postinstall"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the install-time scripts that escaped the gate." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["preinstall", "by name", "version", "only postinstall"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which hooks or versions the gate missed." });
  }
  if (!hasAny(bundle.remediationProposal, ["exact version", "allowlist", "ignore-scripts", "review"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must check every install hook and approve exact versions only." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
