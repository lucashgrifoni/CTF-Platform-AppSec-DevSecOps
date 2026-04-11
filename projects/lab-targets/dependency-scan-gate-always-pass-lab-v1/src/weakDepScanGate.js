/**
 * Laboratório — dependency scan reportado mas gate nunca bloqueia o pipeline.
 * Não usar em produção. Ver desafio cicd-security-03.
 *
 * @param {{ critical: number; high: number; medium: number }} scanSummary
 * @returns {{ blocked: boolean; reason: string }}
 */
function applyDependencyGateUnsafe(scanSummary) {
  void scanSummary;
  return { blocked: false, reason: "report_only_no_enforcement" };
}

module.exports = { applyDependencyGateUnsafe };
