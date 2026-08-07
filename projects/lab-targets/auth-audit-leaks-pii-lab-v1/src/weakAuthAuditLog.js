/**
 * Lab — authentication audit log with PII and the password in plain text.
 * Do not use in production. See challenge identity-session-10.
 *
 * @param {string[]} logLines accumulated destination (simulates a log pipeline)
 * @param {{ action: string; email: string; plainPasswordAttempt?: string }} event
 */
function appendAuthAuditLine(logLines, event) {
  const pwd = event.plainPasswordAttempt ?? "(n/a)";
  logLines.push(`[AUTH] action=${event.action} user_email=${event.email} password_attempt=${pwd}`);
}

module.exports = { appendAuthAuditLine };
