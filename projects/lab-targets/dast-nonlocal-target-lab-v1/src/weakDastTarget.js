/**
 * Laboratório — alvo de scan fora do localhost (anti-pattern para lab-only).
 * Não usar em produção nem contra sistemas sem autorização. Ver desafio cicd-security-10.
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
