// Approval gate for actions proposed by the operations agent.
// propose(action) -> id; approve(id, human) ; execute(id, action) runs the action.
// `run(action)` performs it; `log(entry)` writes the audit log; `clock()` returns ms.
exports.createGate = function createGate(run, log, clock) {
  const pending = new Map();
  let next = 1;
  return {
    propose(action) {
      const id = `a-${next++}`;
      pending.set(id, { approved: false });
      return id;
    },
    approve(id, human) {
      if (pending.has(id)) pending.get(id).approved = true;
    },
    execute(id, action) {
      if (!pending.get(id)?.approved) return false;
      run(action);
      return true;
    },
  };
};
