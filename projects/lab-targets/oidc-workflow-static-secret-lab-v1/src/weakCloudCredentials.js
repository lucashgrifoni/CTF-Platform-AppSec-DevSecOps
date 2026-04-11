/**
 * Laboratório — escolha de credenciais sem OIDC / sem rotação.
 * Não usar em produção. Ver desafio cicd-security-08.
 *
 * @returns {{ useOidc: boolean, staticSecretEnv: string }}
 */
function selectCloudCredentialsUnsafe() {
  return {
    useOidc: false,
    staticSecretEnv: "CLOUD_ADMIN_TOKEN_LONG_LIVED",
  };
}

module.exports = { selectCloudCredentialsUnsafe };
