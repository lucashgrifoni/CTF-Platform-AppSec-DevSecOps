/**
 * Lab — policy of job that ignores isolation of the runner.
 * Do not use in production. See challenge cicd-security-05.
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
