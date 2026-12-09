// Device sessions for the lab app: users can list and sign out their sessions.
const MAX_AGE = 30 * 24 * 60 * 60 * 1000;

exports.createSessionStore = function createSessionStore() {
  const sessions = new Map(); // id -> { id, userId, device, createdAt }
  let next = 1;
  return {
    create(userId, device, now) { const id = `s-${next++}`; sessions.set(id, { id, userId, device, createdAt: now }); return id; },
    isValid(id, now) {
      const session = sessions.get(id);
      return Boolean(session) && (now === undefined || now - session.createdAt < MAX_AGE);
    },
    list(userId) { return [...sessions.values()].filter(s => s.userId === userId).map(s => ({ ...s })); },
    // Called from "Sign out this device": the caller is the logged-in user.
    revoke(caller, sessionId) {
      const session = sessions.get(sessionId);
      if (!session || session.userId !== caller.userId) return false; // only your own sessions
      return sessions.delete(sessionId);
    },
    // After a password change, every other session of the user ends.
    passwordChanged(userId, currentSessionId) {
      for (const [id, session] of sessions) if (session.userId === userId && id !== currentSessionId) sessions.delete(id);
    },
  };
};
