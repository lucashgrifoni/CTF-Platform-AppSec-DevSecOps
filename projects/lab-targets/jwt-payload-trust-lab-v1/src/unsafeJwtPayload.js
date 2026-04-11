/**
 * Laboratório — confia no payload JWT sem verificar assinatura nem claims.
 * Ver desafio identity-session-03.
 *
 * @param {string} token compact JWT (3 segmentos)
 * @returns {Record<string, unknown> | null}
 */
function readJwtPayloadWithoutSignatureCheck(token) {
  const parts = String(token).split('.');
  if (parts.length < 2) return null;
  try {
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

module.exports = { readJwtPayloadWithoutSignatureCheck };
