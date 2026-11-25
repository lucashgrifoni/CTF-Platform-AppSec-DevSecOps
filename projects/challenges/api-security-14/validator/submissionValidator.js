function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["prototype", "__proto__", "merge", "pollution"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must describe how the merged body changed a shared prototype.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["__proto__", "own property", "hasown", "allowlist", "null prototype"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must skip prototype keys in the merge and read permissions as own properties.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
