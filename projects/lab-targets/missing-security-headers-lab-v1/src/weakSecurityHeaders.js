/**
 * Laboratório — mapa de cabeçalhos sem baseline de segurança.
 * Não envia resposta HTTP. Ver desafio web-monolith-10.
 *
 * @returns {Record<string, string>}
 */
function getBaselineSecurityHeaders() {
  // Intencional: sem Strict-Transport-Security, Content-Security-Policy, X-Frame-Options,
  // X-Content-Type-Options, Referrer-Policy, Permissions-Policy, etc.
  return {
    Server: 'Lab-App/1.0',
  };
}

module.exports = { getBaselineSecurityHeaders };
