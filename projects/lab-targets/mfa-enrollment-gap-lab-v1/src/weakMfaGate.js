/**
 * Laboratório — acções sensíveis permitidas sem MFA quando o utilizador ainda não completou enrolamento.
 * Não usar em produção. Ver desafio identity-session-06.
 *
 * @param {boolean} userCompletedMfaEnrollment
 * @param {boolean} secondFactorAssertionValid segundo factor válido neste pedido (ex.: TOTP/WebAuthn)
 * @returns {boolean} se a operação sensível seria autorizada
 */
function allowSensitiveOperation(userCompletedMfaEnrollment, secondFactorAssertionValid) {
  if (!userCompletedMfaEnrollment) {
    return true;
  }
  return secondFactorAssertionValid === true;
}

module.exports = { allowSensitiveOperation };
