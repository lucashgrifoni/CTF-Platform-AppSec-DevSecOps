/**
 * Laboratório — destino de redirect a partir de parâmetro sem validação.
 * Não define Location nem responde ao cliente. Ver desafio web-monolith-08.
 *
 * @param {string | undefined} nextUrl valor do parâmetro (ex.: query `next`)
 * @returns {{ redirectTo: string | undefined }}
 */
function resolveRedirectTarget(nextUrl) {
  // Intencional: sem allowlist de host, sem bloqueio de esquemas perigosos, sem path relativo seguro.
  return { redirectTo: nextUrl };
}

module.exports = { resolveRedirectTarget };
