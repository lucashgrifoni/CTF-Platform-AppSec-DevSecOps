/**
 * Lab — log of audit of authentication with PII and password in clear.
 * Do not use in production. See challenge identity-session-10.
 *
 * @param {string[]} logLines destination accumulated (simulates pipeline of log)
 * @param {{ action: string; email: string; plainPasswordAttempt?: string }} event
 */
function appendAuthAuditLine(logLines, event) {
  const pwd = event.plainPasswordAttempt ?? "(n/a)";
  logLines.push(`[AUTH] action=${event.action} user_email=${event.email} password_attempt=${pwd}`);
}

module.exports = { appendAuthAuditLine };
