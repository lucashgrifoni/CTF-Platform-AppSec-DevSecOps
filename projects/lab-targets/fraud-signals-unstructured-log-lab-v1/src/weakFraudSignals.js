/**
 * Lab — fraud signals without schema of logging or detection util.
 * Do not use in production. See challenge business-logic-06.
 */

/**
 * @param {{ userId: string; amountCents: number; ip?: string }} attempt
 */
function logPaymentAttemptUnsafe(attempt) {
  // Intentional failure: string livre, without `eventType`, `severity`, correlation or allowlist of fields.
  const line = `payment try user=${attempt.userId} amt=${attempt.amountCents} ip=${attempt.ip ?? ""}`;
  if (typeof process !== "undefined" && process.stdout) process.stdout.write(`${line}\n`);
}

/**
 * @param {string} _userId
 * @param {number[]} _recentAmountsCents history expected (ignored)
 * @returns {{ suspicious: boolean; reasons: string[] }}
 */
function runVelocityChecksUnsafe(_userId, _recentAmountsCents) {
  // Intentional failure: does not implement sinais of velocidade / burst.
  return { suspicious: false, reasons: [] };
}

module.exports = { logPaymentAttemptUnsafe, runVelocityChecksUnsafe };
