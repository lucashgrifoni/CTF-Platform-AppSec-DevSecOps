/**
 * Lab — mass assignment: merges the payload into the profile without an allowlist.
 * Do not use in production. See challenge api-security-02.
 */

/** @type {{ id: string; name: string; role: string }} */
let user = { id: "u-1", name: "Alice", role: "user" };

const DEFAULT_USER = () => ({ id: "u-1", name: "Alice", role: "user" });

/**
 * Intentionally insecure: spreads every key of the payload onto the user record.
 * @param {Record<string, unknown>} payload
 */
function applyProfileUpdate(payload) {
  user = { ...user, ...payload };
  return user;
}

function getUser() {
  return user;
}

function resetUser() {
  user = DEFAULT_USER();
}

module.exports = { applyProfileUpdate, getUser, resetUser };
