function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["securitycontext", "runasnonroot", "privileged", "kubernetes"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must mention securityContext and the main flags.",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.rootCauseExplanation, ["default", "privilege", "escalation", "non-root"])) {
    findings.push({
      code: "root-cause-not-aligned",
      message: "Root cause must explain why insecure defaults increase risk (privileged/escalation/root).",
      severity: "high",
    });
  }

  if (!hasAny(bundle.remediationProposal, ["runasnonroot", "allowprivilegeescalation", "privileged"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must cite the three flags (runAsNonRoot, allowPrivilegeEscalation, privileged).",
      severity: "high",
    });
  }

  if (!hasAny(bundle.hardeningProposal, ["policy", "admission", "gate", "scan"])) {
    findings.push({
      code: "hardening-not-aligned",
      message: "Hardening must mention policies/admission controls and gates for manifests.",
      severity: "low",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };

