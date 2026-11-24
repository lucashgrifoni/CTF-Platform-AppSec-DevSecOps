// Account preferences API. PATCH /me/preferences sends a JSON object that is merged into
// the saved preferences, so a client can change one nested field without resending the rest.

function merge(target, source) {
  for (const key of Object.keys(source)) {
    const value = source[key];
    if (value && typeof value === "object" && !Array.isArray(value)) {
      if (!target[key] || typeof target[key] !== "object") target[key] = {};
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

// Staff with the audit permission may read the audit log.
exports.canReadAuditLog = function canReadAuditLog(user) {
  return user.permissions.auditLog === true;
};
