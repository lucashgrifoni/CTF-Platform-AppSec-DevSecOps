/**
 * Lab — policy of password superficial and login without throttling (cred stuffing friendly).
 * Do not use in production. See challenge identity-session-07.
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
 * @param {number} failedAttemptsInWindow failures recentes in the same account or IP (ignoreds intentionally)
 * @returns {boolean} sand the new POST /login should be processed without delay
 */
function allowLoginAttemptWithoutThrottle(failedAttemptsInWindow) {
  void failedAttemptsInWindow;
  return true;
}

module.exports = { passwordMeetsPolicy, allowLoginAttemptWithoutThrottle, MIN_LENGTH_SUPERFICIAL };
