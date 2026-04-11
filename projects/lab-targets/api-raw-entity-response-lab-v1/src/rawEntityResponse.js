/**
 * Laboratório — payload de API = entidade interna sem filtrar campos.
 * Não envia resposta HTTP. Ver desafio api-security-06.
 *
 * @param {Record<string, unknown>} userEntity registo “rich” (laboratório)
 * @returns {{ jsonBody: Record<string, unknown> }}
 */
function buildUserDetailResponse(userEntity) {
  // Intencional: sem pick() de campos seguros; cliente vê o mesmo que o repositório.
  return { jsonBody: { ...userEntity } };
}

module.exports = { buildUserDetailResponse };
