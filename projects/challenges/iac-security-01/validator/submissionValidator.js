function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["public", "acl", "bucket"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the public ACL or the disabled public-access block on the bucket." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["acl", "public", "block"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the ACL and the disabled guards expose the bucket." });
  }
  if (!hasAny(bundle.remediationProposal, ["block public", "public access block", "ignore_public_acls", "restrict", "bucketownerenforced"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must enable Block Public Access and remove the public ACL." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
