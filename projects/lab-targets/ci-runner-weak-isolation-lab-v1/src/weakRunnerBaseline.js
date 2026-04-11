/**
 * Laboratório — política de job que ignora isolamento do runner.
 * Não usar em produção. Ver desafio cicd-security-05.
 *
 * @returns {{ privileged: boolean, hostNetwork: boolean, sharedWithOtherTenants: boolean }}
 */
function runnerExecutionPolicyUnsafe() {
  return {
    privileged: true,
    hostNetwork: true,
    sharedWithOtherTenants: true,
  };
}

module.exports = { runnerExecutionPolicyUnsafe };
