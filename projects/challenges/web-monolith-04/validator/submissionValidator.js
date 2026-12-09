function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["ssrf", "metadata", "dns", "preview"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the internal address the preview reached." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["blocklist", "hostname", "dns", "rebinding", "encoding"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why checking host strings is not enough." });
  }
  if (!hasAny(bundle.remediationProposal, ["resolve", "public", "pin", "https", "cidr"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must check resolved addresses and pin the connection." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
