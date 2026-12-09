// Admin actions for the lab console. `audit(record)` appends to the audit trail;
// `clock()` returns the current time as an ISO string.
// Every attempt is recorded, allowed or denied, with who did what to whom and when.
exports.createAdmin = function createAdmin(users, audit, clock) {
  function record(action, actor, targetId, outcome, extra = {}) {
    audit({ action, actorId: actor?.id ?? null, targetId, outcome, at: clock(), ...extra });
  }
  return {
    changeRole(actor, userId, role) {
      if (!actor?.isAdmin || !users.has(userId)) {
        record("change-role", actor, userId, "denied", { role });
        return false;
      }
      const previous = users.get(userId).role;
      users.get(userId).role = role;
      record("change-role", actor, userId, "success", { role, previousRole: previous });
      return true;
    },
    resetMfa(actor, userId) {
      if (!actor?.isAdmin || !users.has(userId)) {
        record("reset-mfa", actor, userId, "denied");
        return false;
      }
      users.get(userId).mfa = null;
      record("reset-mfa", actor, userId, "success");
      return true;
    },
    exportUsers(actor) {
      if (!actor?.isAdmin) {
        record("export-users", actor, null, "denied");
        return null;
      }
      const rows = [...users.values()].map(user => ({ id: user.id, email: user.email, role: user.role }));
      record("export-users", actor, null, "success", { count: rows.length });
      return rows;
    },
  };
};
