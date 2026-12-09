function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["typosquat", "look-alike", "lookalike", "expresss"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention a look-alike dependency name." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["list", "known", "exact", "blocklist"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why a fixed list of known names misses new look-alikes." });
  }
  if (!hasAny(bundle.remediationProposal, ["distance", "normaliz", "similar", "levenshtein", "skeleton"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must detect look-alikes by similarity or normalization." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
