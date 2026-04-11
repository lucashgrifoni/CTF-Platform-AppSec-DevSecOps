/**
 * Laboratório — registo de audit de autenticação com PII e password em claro.
 * Não usar em produção. Ver desafio identity-session-10.
 *
 * @param {string[]} logLines destino acumulado (simula pipeline de log)
 * @param {{ action: string; email: string; plainPasswordAttempt?: string }} event
 */
function appendAuthAuditLine(logLines, event) {
  const pwd = event.plainPasswordAttempt ?? "(n/a)";
  logLines.push(`[AUTH] action=${event.action} user_email=${event.email} password_attempt=${pwd}`);
}

module.exports = { appendAuthAuditLine };
