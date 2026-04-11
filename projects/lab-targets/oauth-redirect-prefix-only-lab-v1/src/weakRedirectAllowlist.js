/**
 * Laboratório — validação de redirect_uri por prefixo (allowlist ineffective).
 * Não usar em produção. Ver desafio identity-session-08.
 *
 * @param {string} requestedRedirectUri valor recebido no parâmetro redirect_uri
 * @param {string} registeredCallbackPrefix prefixo configurado (ex.: origem autorizada sem regra exacta)
 * @returns {boolean}
 */
function isRedirectUriAllowed(requestedRedirectUri, registeredCallbackPrefix) {
  return (
    typeof requestedRedirectUri === "string" &&
    typeof registeredCallbackPrefix === "string" &&
    requestedRedirectUri.startsWith(registeredCallbackPrefix)
  );
}

module.exports = { isRedirectUriAllowed };
