function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["bola", "object level", "object-level", "id enumeration", "order-2"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidência deve mencionar BOLA e/ou demonstração de acesso indevido por orderId.",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.rootCauseExplanation, ["ownership", "autoriza", "order.userid", "userId", "sem check"])) {
    findings.push({
      code: "root-cause-not-aligned",
      message: "Causa raiz deve explicar a falta de check de ownership (autorização por objeto).",
      severity: "high",
    });
  }

  if (!hasAny(bundle.remediationProposal, ["check", "ownership", "authorization", "deny", "server-side"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediação deve propor validação server-side de ownership (deny-by-default).",
      severity: "high",
    });
  }

  if (!hasAny(bundle.hardeningProposal, ["test", "regression", "logging", "rate", "alert"])) {
    findings.push({
      code: "hardening-not-aligned",
      message: "Hardening deve mencionar testes anti-regressão e/ou monitoração/alerta de abuso.",
      severity: "low",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };

