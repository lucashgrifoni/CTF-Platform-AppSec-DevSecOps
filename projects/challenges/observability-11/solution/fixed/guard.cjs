// Access checks for the lab document service.
// `emit(event)` sends a security event to the SIEM; `now()` returns the time in ms.
const WINDOW_MS = 60_000;
const BURST = 5;

exports.createGuard = function createGuard(acl, emit, now) {
  const recent = new Map(); // userId -> { times: number[], alerted: boolean }
  return {
    check(user, documentId, action) {
      const rule = Object.hasOwn(acl, documentId) ? acl[documentId] : undefined;
      const allowed = Boolean(rule && Object.hasOwn(rule, action) && rule[action].includes(user.id));
      if (allowed) return true;
      const at = now();
      // Only identifiers go to the SIEM: never the session token or other user fields.
      emit({ event: "authz_denied", userId: user.id, documentId, action, at });
      const state = recent.get(user.id) ?? { times: [], alerted: false };
      state.times = state.times.filter(time => at - time < WINDOW_MS);
      if (state.times.length === 0) state.alerted = false;
      state.times.push(at);
      if (state.times.length >= BURST && !state.alerted) {
        state.alerted = true;
        emit({ event: "authz_denied_burst", userId: user.id, count: state.times.length, windowMs: WINDOW_MS, at });
      }
      recent.set(user.id, state);
      return false;
    },
  };
};
