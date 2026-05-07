function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["0.0.0.0/0", "ingress", "terraform"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must mention the open ingress (0.0.0.0/0) and the Terraform file.",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.rootCauseExplanation, ["cidr", "0.0.0.0/0", "exposed", "world"])) {
    findings.push({
      code: "root-cause-not-aligned",
      message: "Root cause must explain why 0.0.0.0/0 is undue exposure.",
      severity: "high",
    });
  }

  if (!hasAny(bundle.remediationProposal, ["restr", "cidr", "least", "privilege"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must propose restricting CIDR/ports (least privilege).",
      severity: "high",
    });
  }

  if (!hasAny(bundle.hardeningProposal, ["policy", "scan", "gate", "review"])) {
    findings.push({
      code: "hardening-not-aligned",
      message: "Hardening must mention policy-as-code/scan and gates to prevent regression.",
      severity: "low",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };

