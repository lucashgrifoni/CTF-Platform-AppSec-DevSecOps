function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(w));
}

/**
 * Validador de submissão (challenge-specific) — determinístico, lab-only.
 * Regras simples (heurísticas) para garantir cobertura mínima do conteúdo educativo.
 */
function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["path traversal", "traversal", "../"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidência deve mencionar o cenário de path traversal (ex.: '../' ou descrição).",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.rootCauseExplanation, ["path.join", "join", "escape", "baseDir", "diretório base"])) {
    findings.push({
      code: "root-cause-not-aligned",
      message: "Causa raiz deve explicar por que `path.join(baseDir, userPath)` permite escapar do baseDir.",
      severity: "high",
    });
  }

  if (!hasAny(bundle.remediationProposal, ["path.resolve", "resolve", "canonical", "canônico"])) {
    findings.push({
      code: "remediation-missing-resolve",
      message: "Remediação deve propor resolução canônica (ex.: `path.resolve`) antes de validar boundary.",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.hardeningProposal, ["startsWith", "boundary", "prefix", "teste", "regression"])) {
    findings.push({
      code: "hardening-missing-boundary",
      message: "Hardening deve mencionar boundary check (ex.: prefix/startsWith) e/ou testes anti-regressão.",
      severity: "low",
    });
  }

  const ok = findings.length === 0;
  return {
    ok,
    findings,
    evidenceHints: ok
      ? []
      : [
          "Inclua exemplos concretos (inputs) e explique o efeito no path resolvido.",
          "Proponha testes/guardrails adicionais para evitar regressão.",
        ],
  };
}

module.exports = { validateSubmission };

