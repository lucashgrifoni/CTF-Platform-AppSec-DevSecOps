/**
 * Laboratório — guardar JWT em armazenamento tipo localStorage (acessível a script).
 * Não usar em produção. Ver desafio identity-session-09.
 *
 * Em browser corresponderia a `localStorage.setItem(key, jwt)`. Aqui usa-se um `Map` para testes sem DOM.
 *
 * @param {Map<string, string>} storage simula localStorage por chave/valor
 * @param {string} jwt token completo
 * @param {string} [key='access_token']
 */
function persistJwtInLocalStorage(storage, jwt, key = "access_token") {
  storage.set(key, jwt);
}

module.exports = { persistJwtInLocalStorage };
