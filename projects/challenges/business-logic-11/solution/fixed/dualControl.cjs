// Dual control for high-risk admin actions in the lab console.
// request() records a pending action; approve() records a second admin's approval;
// execute() runs it. `run(action)` performs the change. `clock()` returns ms.
const APPROVAL_TTL_MS = 15 * 60_000;

exports.createDualControl = function createDualControl(run, clock) {
  const pending = new Map();
  let next = 1;
  const isAdmin = actor => actor?.role === "admin" && typeof actor.id === "string";
  return {
    request(actor, action) {
      if (!isAdmin(actor)) return null;
      const id = `r-${next++}`;
      // Flags inside the action (such as preApproved) are data, never approval.
      pending.set(id, { requester: actor.id, action, approvedBy: null, approvedAt: null, state: "pending" });
      return id;
    },
    approve(approver, id) {
      const entry = pending.get(id);
      if (!entry || entry.state !== "pending" || !isAdmin(approver) || approver.id === entry.requester) return false;
      entry.approvedBy = approver.id;
      entry.approvedAt = clock();
      entry.state = "approved";
      return true;
    },
    execute(id) {
      const entry = pending.get(id);
      if (!entry || entry.state !== "approved" || clock() - entry.approvedAt > APPROVAL_TTL_MS) return false;
      entry.state = "executed";
      run(entry.action);
      return true;
    },
  };
};
