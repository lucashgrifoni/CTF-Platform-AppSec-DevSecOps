exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["conversationid","conversation id","orgid","org","another user","other user","colleague","cache","guess","idor","shared"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe how another user reached a conversation or a cached answer that was not theirs." });
  }
  if (!["userid","owner","per user","randomuuid","random","indistinguishable","same refusal","map"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain how the corrected memory ties conversations and cached answers to the userId, and why unknown and foreign ids get the same refusal." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
