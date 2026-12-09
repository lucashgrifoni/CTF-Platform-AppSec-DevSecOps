// Admin actions for the lab console. `audit(record)` appends to the audit trail;
// `clock()` returns the current time as an ISO string.
exports.createAdmin = function createAdmin(users, audit, clock) {
  return {
    changeRole(actor, userId, role) {
      if (!actor.isAdmin || !users.has(userId)) return false;
      users.get(userId).role = role;
      return true;
    },
    resetMfa(actor, userId) {
      if (!actor.isAdmin || !users.has(userId)) return false;
      users.get(userId).mfa = null;
      return true;
    },
    exportUsers(actor) {
      if (!actor.isAdmin) return null;
      const rows = [...users.values()].map(user => ({ id: user.id, email: user.email, role: user.role }));
      audit({ action: "export-users" });
      return rows;
    },
  };
};
