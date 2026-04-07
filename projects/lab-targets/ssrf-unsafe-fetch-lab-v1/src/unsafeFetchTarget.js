/**
 * Laboratório — destino de "fetch" a partir de URL não validada (risco SSRF conceptual).
 * Não executa I/O de rede. Ver desafio web-monolith-04.
 *
 * @param {string} userSuppliedUrl URL ou string fornecida pelo utilizador (laboratório)
 * @returns {{ url: string }} objecto que um cliente HTTP ingénuo usaria tal qual
 */
function buildUnsafeFetchTarget(userSuppliedUrl) {
  // Intencional: sem allowlist de host, sem rejeitar RFC1918/link-local/metadata, sem parse defensivo.
  return { url: userSuppliedUrl };
}

module.exports = { buildUnsafeFetchTarget };
