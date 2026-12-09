function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["price", "unitprice", "tamper", "client"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the client-controlled price or quantity." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["client", "trust", "browser", "request"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the server trusted values from the client." });
  }
  if (!hasAny(bundle.remediationProposal, ["server-side", "catalog", "server", "validat"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must price from the server catalog and validate quantities on the server." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
