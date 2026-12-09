// Authentication events for the lab identity service. `emit(event)` writes the audit trail.
// ctx: { ip, userAgent, requestId, at }
// One shape for every event: who, what, outcome, when, from where. Never secrets.
exports.createAuthAudit = function createAuthAudit(emit) {
  const base = (type, outcome, ctx, fields) => emit({
    type, outcome, at: ctx.at, ip: ctx.ip, userAgent: String(ctx.userAgent ?? "").slice(0, 256), requestId: ctx.requestId, ...fields,
  });
  return {
    loginSucceeded(user, ctx) { base("auth.login", "success", ctx, { userId: user.id, method: user.lastMethod ?? "password+mfa" }); },
    // The attempted name is kept for spraying analysis (truncated); the password never is.
    loginFailed(username, password, reason, ctx) {
      base("auth.login", "failure", ctx, { attemptedUsername: String(username ?? "").slice(0, 64), reason });
    },
    lockedOut(user, ctx) { base("auth.lockout", "success", ctx, { userId: user.id }); },
    passwordReset(user, ctx) { base("auth.password_reset", "success", ctx, { userId: user.id }); },
    mfaChanged(user, change, ctx) { base("auth.mfa_changed", "success", ctx, { userId: user.id, change }); },
  };
};
