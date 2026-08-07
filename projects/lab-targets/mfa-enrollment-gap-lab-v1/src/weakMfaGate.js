/**
 * Lab — sensitive actions allowed without MFA when the user has not yet completed enrollment.
 * Do not use in production. See challenge identity-session-06.
 *
 * @param {boolean} userCompletedMfaEnrollment
 * @param {boolean} secondFactorAssertionValid second factor valid for this request (e.g., TOTP/WebAuthn)
 * @returns {boolean} whether the sensitive operation would be authorized
 */
function allowSensitiveOperation(userCompletedMfaEnrollment, secondFactorAssertionValid) {
  if (!userCompletedMfaEnrollment) {
    return true;
  }
  return secondFactorAssertionValid === true;
}

module.exports = { allowSensitiveOperation };
