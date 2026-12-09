// Authentication events for the lab identity service. `emit(event)` writes the audit trail.
// ctx: { ip, userAgent, requestId, at }
exports.createAuthAudit = function createAuthAudit(emit) {
  return {
    loginSucceeded(user, ctx) { emit({ type: "login", user: user.username }); },
    loginFailed(username, password, reason, ctx) { },
    lockedOut(user, ctx) { },
    passwordReset(user, ctx) { emit({ type: "reset", user }); },
    mfaChanged(user, change, ctx) { },
  };
};
