/**
 * Lab — fraud signals with no logging schema and no useful detection.
 * Do not use in production. See challenge business-logic-06.
 */

/**
 * @param {{ userId: string; amountCents: number; ip?: string }} attempt
 */
function logPaymentAttemptUnsafe(attempt) {
  // Intentional flaw: free-text string, with no `eventType`, `severity`, correlation or field allowlist.
  const line = `payment try user=${attempt.userId} amt=${attempt.amountCents} ip=${attempt.ip ?? ""}`;
  if (typeof process !== "undefined" && process.stdout) process.stdout.write(`${line}\n`);
}

/**
 * @param {string} _userId
 * @param {number[]} _recentAmountsCents expected history (ignored)
 * @returns {{ suspicious: boolean; reasons: string[] }}
 */
function runVelocityChecksUnsafe(_userId, _recentAmountsCents) {
  // Intentional flaw: does not implement velocity / burst signals.
  return { suspicious: false, reasons: [] };
}

module.exports = { logPaymentAttemptUnsafe, runVelocityChecksUnsafe };
