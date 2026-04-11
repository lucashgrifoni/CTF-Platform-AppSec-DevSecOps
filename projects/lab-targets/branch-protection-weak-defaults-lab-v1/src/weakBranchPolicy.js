/**
 * Laboratório — política de branch permissiva (anti-pattern).
 * Não usar em produção. Ver desafio cicd-security-07.
 *
 * @returns {{ requirePullRequest: boolean, requiredStatusChecks: string[], allowForcePush: boolean }}
 */
function defaultBranchPolicyUnsafe() {
  return {
    requirePullRequest: false,
    requiredStatusChecks: [],
    allowForcePush: true,
  };
}

module.exports = { defaultBranchPolicyUnsafe };
