// Device sessions for the lab app: users can list and sign out their sessions.
exports.createSessionStore = function createSessionStore() {
  const sessions = new Map(); // id -> { id, userId, device, createdAt }
  let next = 1;
  return {
    create(userId, device, now) { const id = `s-${next++}`; sessions.set(id, { id, userId, device, createdAt: now }); return id; },
    isValid(id) { return sessions.has(id); },
    list(userId) { return [...sessions.values()].filter(s => s.userId === userId); },
    // Called from "Sign out this device": the caller is the logged-in user.
    revoke(caller, sessionId) { return sessions.delete(sessionId); },
    passwordChanged(userId, currentSessionId) { },
  };
};
