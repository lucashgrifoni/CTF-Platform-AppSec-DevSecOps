/**
 * Laboratório — política de password superficial e login sem throttling (cred stuffing amigável).
 * Não usar em produção. Ver desafio identity-session-07.
 */

const MIN_LENGTH_SUPERFICIAL = 6;

/**
 * @param {string} plainPassword
 * @returns {boolean}
 */
function passwordMeetsPolicy(plainPassword) {
  return typeof plainPassword === "string" && plainPassword.length >= MIN_LENGTH_SUPERFICIAL;
}

/**
 * @param {number} failedAttemptsInWindow falhas recentes na mesma conta ou IP (ignoradas intencionalmente)
 * @returns {boolean} se um novo POST /login deve ser processado sem atraso
 */
function allowLoginAttemptWithoutThrottle(failedAttemptsInWindow) {
  void failedAttemptsInWindow;
  return true;
}

module.exports = { passwordMeetsPolicy, allowLoginAttemptWithoutThrottle, MIN_LENGTH_SUPERFICIAL };
