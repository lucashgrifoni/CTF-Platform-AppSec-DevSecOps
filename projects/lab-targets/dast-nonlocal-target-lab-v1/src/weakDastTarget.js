/**
 * Lab — scan target outside localhost (anti-pattern for lab-only scope).
 * Do not use in production or against systems without authorization. See challenge cicd-security-10.
 *
 * @returns {{ targetUrl: string, labOnlyEnforced: boolean }}
 */
function dastScanTargetUnsafe() {
  return {
    targetUrl: "https://vendor-staging.shared.example/",
    labOnlyEnforced: false,
  };
}

module.exports = { dastScanTargetUnsafe };
