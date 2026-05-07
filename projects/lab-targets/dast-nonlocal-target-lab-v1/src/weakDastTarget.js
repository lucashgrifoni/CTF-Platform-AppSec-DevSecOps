/**
 * Lab — target of scan outside the localhost (anti-pattern for lab-only).
 * Do not usesr in production or against sistebut without authorization. See challenge cicd-security-10.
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
