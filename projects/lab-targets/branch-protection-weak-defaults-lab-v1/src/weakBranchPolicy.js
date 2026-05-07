/**
 * Lab — policy of branch permissive (anti-pattern).
 * Do not use in production. See challenge cicd-security-07.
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
