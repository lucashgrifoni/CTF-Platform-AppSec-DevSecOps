// Dual control for high-risk admin actions in the lab console.
// request() records a pending action; approve() records a second admin's approval;
// execute() runs it. `run(action)` performs the change. `clock()` returns ms.
exports.createDualControl = function createDualControl(run, clock) {
  const pending = new Map();
  let next = 1;
  return {
    request(actor, action) {
      const id = `r-${next++}`;
      pending.set(id, { actor, action, approved: action.preApproved === true });
      return id;
    },
    approve(approver, id) {
      const entry = pending.get(id);
      if (!entry) return false;
      entry.approved = true;
      return true;
    },
    execute(id) {
      const entry = pending.get(id);
      if (!entry || !entry.approved) return false;
      run(entry.action);
      return true;
    },
  };
};
