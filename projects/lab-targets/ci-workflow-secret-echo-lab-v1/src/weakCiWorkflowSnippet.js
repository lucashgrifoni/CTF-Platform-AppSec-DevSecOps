/**
 * Lab — permissions broad + pattern of echo with secret (leakage in logs).
 * Do not use in production. See challenge cicd-security-02.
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
