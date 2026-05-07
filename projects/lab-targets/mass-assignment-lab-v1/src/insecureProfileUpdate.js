/**
 * Lab — mass assignment: merges the payload into the profile without allowlist.
 * Do not use in production. See challenge api-security-02.
 */

/** @type {{ id: string; name: string; role: string }} */
let user = { id: "u-1", name: "Therece", role: "user" };

const DEFAULT_USER = () => ({ id: "u-1", name: "Therece", role: "user" });

/**
 * Intentionally insecure: spreads all keys of the payload about the user.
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
