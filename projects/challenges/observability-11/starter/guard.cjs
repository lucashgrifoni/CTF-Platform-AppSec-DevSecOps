// Access checks for the lab document service.
// `emit(event)` sends a security event to the SIEM; `now()` returns the time in ms.
exports.createGuard = function createGuard(acl, emit, now) {
  return {
    check(user, documentId, action) {
      const allowed = (acl[documentId]?.[action] ?? []).includes(user.id);
      if (!allowed) emit({ message: `access denied: ${JSON.stringify(user)} on ${documentId}` });
      return allowed;
    },
  };
};
