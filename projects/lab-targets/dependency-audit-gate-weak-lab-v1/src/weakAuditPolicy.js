/**
 * Laboratório — ‘gate’ que não falha para high/moderate sem triagem real.
 * Não invoca npm. Ver desafio web-monolith-12.
 *
 * @param {'low' | 'moderate' | 'high' | 'critical'} severity severidade normalizada (laboratório)
 * @returns {{ blocksRelease: boolean }}
 */
function auditGateDecision(severity) {
  // Intencional: só critical barra; high acumula dívida de CVE aceite tacitamente.
  const blocksRelease = severity === 'critical';
  return { blocksRelease };
}

module.exports = { auditGateDecision };
