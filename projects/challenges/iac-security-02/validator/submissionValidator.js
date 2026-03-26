function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["0.0.0.0/0", "ingress", "terraform"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidência deve mencionar o ingress aberto (0.0.0.0/0) e o arquivo Terraform.",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.rootCauseExplanation, ["cidr", "0.0.0.0/0", "exposto", "mundo"])) {
    findings.push({
      code: "root-cause-not-aligned",
      message: "Causa raiz deve explicar por que 0.0.0.0/0 é exposição indevida.",
      severity: "high",
    });
  }

  if (!hasAny(bundle.remediationProposal, ["restr", "cidr", "least", "privilege"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediação deve propor restringir CIDR/portas (least privilege).",
      severity: "high",
    });
  }

  if (!hasAny(bundle.hardeningProposal, ["policy", "scan", "gate", "review"])) {
    findings.push({
      code: "hardening-not-aligned",
      message: "Hardening deve mencionar policy-as-code/scan e gates para evitar regressão.",
      severity: "low",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };

