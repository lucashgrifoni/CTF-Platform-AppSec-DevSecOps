/**
 * Laboratório — concatenação insegura em HTML (XSS reflectido possível).
 * Não usar em produção. Ver desafio web-monolith-02.
 *
 * @param {string} displayName input controlável pelo "utilizador"
 * @returns {string} fragmento HTML
 */
function buildGreetingHtml(displayName) {
  // Intencional: falta escape/encoding para o contexto HTML.
  return `<div class="greeting">Olá, ${displayName}</div>`;
}

module.exports = { buildGreetingHtml };
