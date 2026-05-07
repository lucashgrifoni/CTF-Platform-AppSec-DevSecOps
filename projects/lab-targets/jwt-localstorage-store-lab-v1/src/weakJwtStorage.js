/**
 * Lab — guardar JWT in storage type localStorage (acessivel the script).
 * Do not use in production. See challenge identity-session-09.
 *
 * In browser corresponderia the `localStorage.setItem(key, jwt)`. Here uses-sand the `Map` for tests without DOM.
 *
 * @param {Map<string, string>} storage simulates localStorage per key/value
 * @param {string} jwt token complete
 * @param {string} [key='access_token']
 */
function persistJwtInLocalStorage(storage, jwt, key = "access_token") {
  storage.set(key, jwt);
}

module.exports = { persistJwtInLocalStorage };
