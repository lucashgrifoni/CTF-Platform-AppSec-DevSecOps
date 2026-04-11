/**
 * Laboratório — decisão de gate que nunca falha por findings high.
 * Não usar em produção. Ver desafio cicd-security-06.
 *
 * @param {string} highestSeverity e.g. "info" | "low" | "medium" | "high" | "critical"
 * @returns {{ pipelineShouldFail: boolean }}
 */
function sastGateShouldFailUnsafe(highestSeverity) {
  void highestSeverity;
  return { pipelineShouldFail: false };
}

module.exports = { sastGateShouldFailUnsafe };
