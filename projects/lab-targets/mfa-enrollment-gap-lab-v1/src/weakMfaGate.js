/**
 * Lab — actions sensitive alloweds without MFA when the user ainda not completeu enrollment.
 * Do not use in production. See challenge identity-session-06.
 *
 * @param {boolean} userCompletedMfaEnrollment
 * @param {boolean} secondFactorAssertionValid second factor valid in this order (e.g., TOTP/WebAuthn)
 * @returns {boolean} if the operation sensitive seria authorized
 */
function allowSensitiveOperation(userCompletedMfaEnrollment, secondFactorAssertionValid) {
  if (!userCompletedMfaEnrollment) {
    return true;
  }
  return secondFactorAssertionValid === true;
}

module.exports = { allowSensitiveOperation };
