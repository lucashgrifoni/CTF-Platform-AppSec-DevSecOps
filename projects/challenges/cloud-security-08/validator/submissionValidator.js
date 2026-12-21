exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["group","all","public","any account","createvolumepermission","launchpermission","unencrypted"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe who could restore the snapshot or launch the image and what data that exposes." });
  }
  if (!["222233334444","555566667777","block-all-sharing","block-new-sharing","encrypted","userid"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain which account each resource is shared with, which block settings you turned on and why the snapshot is encrypted." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
