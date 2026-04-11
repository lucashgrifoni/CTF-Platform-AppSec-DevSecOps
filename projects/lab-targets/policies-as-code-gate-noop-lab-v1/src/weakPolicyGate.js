/**
 * Laboratório — avaliação de policies sem enforcement no pipeline.
 * Não usar em produção. Ver desafio cicd-security-11.
 *
 * @returns {{ violations: Array<{ rule: string, severity: string }>, blockPipeline: boolean }}
 */
function runPolicyPackUnsafe() {
  return {
    violations: [{ rule: "EXAMPLE_DENY_PUBLIC_ADMIN", severity: "critical" }],
    blockPipeline: false,
  };
}

module.exports = { runPolicyPackUnsafe };
