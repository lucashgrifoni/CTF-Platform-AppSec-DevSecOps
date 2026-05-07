/**
 * Lab — escolha of credentials without OIDC / without routetion.
 * Do not use in production. See challenge cicd-security-08.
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
