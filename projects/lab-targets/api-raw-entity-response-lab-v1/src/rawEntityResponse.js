/**
 * Lab — payload of API = entidade internal without filtrar fields.
 * Do does not send response HTTP. See challenge api-security-06.
 *
 * @param {Record<string, unknown>} userEntity log “rich” (lab)
 * @returns {{ jsonBody: Record<string, unknown> }}
 */
function buildUserDetailResponse(userEntity) {
  // Intentional: without pick() of fields safe; client ve the same that the repositorio.
  return { jsonBody: { ...userEntity } };
}

module.exports = { buildUserDetailResponse };
