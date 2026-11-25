// Account preferences API. PATCH /me/preferences sends a JSON object that is merged into
// the saved preferences, so a client can change one nested field without resending the rest.

// Keys that reach an object's prototype instead of a field of the object.
const FORBIDDEN = new Set(["__proto__", "constructor", "prototype"]);

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function merge(target, source) {
  for (const key of Object.keys(source)) {
    if (FORBIDDEN.has(key)) continue;
    const value = source[key];
    if (isPlainObject(value)) {
      if (!Object.hasOwn(target, key) || !isPlainObject(target[key])) target[key] = {};
      merge(target[key], value);
    } else {
      target[key] = value;
    }
  }
  return target;
}

exports.updatePreferences = function updatePreferences(user, patch) {
  return merge(user.preferences, patch);
};

// Staff with the audit permission may read the audit log. Only the account's own field counts.
exports.canReadAuditLog = function canReadAuditLog(user) {
  return Object.hasOwn(user.permissions, "auditLog") && user.permissions.auditLog === true;
};
