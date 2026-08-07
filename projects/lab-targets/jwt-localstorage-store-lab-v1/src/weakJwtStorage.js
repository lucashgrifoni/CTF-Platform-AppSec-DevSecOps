/**
 * Lab — storing a JWT in a localStorage-style store (accessible to any script).
 * Do not use in production. See challenge identity-session-09.
 *
 * In a browser this would correspond to `localStorage.setItem(key, jwt)`. Here a `Map` is used so the test runs without a DOM.
 *
 * @param {Map<string, string>} storage simulates localStorage as key/value
 * @param {string} jwt the complete token
 * @param {string} [key='access_token']
 */
function persistJwtInLocalStorage(storage, jwt, key = "access_token") {
  storage.set(key, jwt);
}

module.exports = { persistJwtInLocalStorage };
