/**
 * Laboratório — permissões largas + padrão de echo com secret (vazamento em logs).
 * Não usar em produção. Ver desafio cicd-security-02.
 *
 * @returns {{ permissionsLine: string; riskyRunScript: string }}
 */
function buildInsecureWorkflowPatterns() {
  return {
    permissionsLine: "permissions: write-all",
    riskyRunScript: 'echo "TOKEN=${{ secrets.GITHUB_TOKEN }}"',
  };
}

module.exports = { buildInsecureWorkflowPatterns };
