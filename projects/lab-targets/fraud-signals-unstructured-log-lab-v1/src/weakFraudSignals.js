/**
 * Laboratório — fraud signals sem schema de logging nem detecção útil.
 * Não usar em produção. Ver desafio business-logic-06.
 */

/**
 * @param {{ userId: string; amountCents: number; ip?: string }} attempt
 */
function logPaymentAttemptUnsafe(attempt) {
  // Falha intencional: string livre, sem `eventType`, `severity`, correlação ou allowlist de campos.
  const line = `payment try user=${attempt.userId} amt=${attempt.amountCents} ip=${attempt.ip ?? ""}`;
  if (typeof process !== "undefined" && process.stdout) process.stdout.write(`${line}\n`);
}

/**
 * @param {string} _userId
 * @param {number[]} _recentAmountsCents histórico esperado (ignorado)
 * @returns {{ suspicious: boolean; reasons: string[] }}
 */
function runVelocityChecksUnsafe(_userId, _recentAmountsCents) {
  // Falha intencional: não implementa sinais de velocidade / burst.
  return { suspicious: false, reasons: [] };
}

module.exports = { logPaymentAttemptUnsafe, runVelocityChecksUnsafe };
