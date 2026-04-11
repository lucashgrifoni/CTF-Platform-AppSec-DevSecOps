/**
 * Laboratório — Cache-Control catalogado como cache público longo para qualquer rota.
 * Ver desafio api-security-11.
 *
 * @param {'public' | 'authenticated' | string} _routeSensitivity classificação ignorada (laboratório)
 * @returns {string} valor literal para Cache-Control
 */
function resolveCacheControlHeader(_routeSensitivity) {
  void _routeSensitivity;
  // Intencional: ignora sensibilidade; dados autenticados podem ficar em caches partilhados.
  return 'public, max-age=86400';
}

module.exports = { resolveCacheControlHeader };
