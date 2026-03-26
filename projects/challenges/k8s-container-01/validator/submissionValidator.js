function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["securitycontext", "runasnonroot", "privileged", "kubernetes"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidência deve mencionar securityContext e as flags principais.",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.rootCauseExplanation, ["default", "privilege", "escalation", "non-root"])) {
    findings.push({
      code: "root-cause-not-aligned",
      message: "Causa raiz deve explicar por que defaults inseguros aumentam risco (privileged/escalation/root).",
      severity: "high",
    });
  }

  if (!hasAny(bundle.remediationProposal, ["runasnonroot", "allowprivilegeescalation", "privileged"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediação deve citar as três flags (runAsNonRoot, allowPrivilegeEscalation, privileged).",
      severity: "high",
    });
  }

  if (!hasAny(bundle.hardeningProposal, ["policy", "admission", "gate", "scan"])) {
    findings.push({
      code: "hardening-not-aligned",
      message: "Hardening deve mencionar policies/admission controls e gates para manifests.",
      severity: "low",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };

