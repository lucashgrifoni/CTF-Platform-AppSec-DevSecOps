// Approval gate for actions proposed by the operations agent.
// propose(action) -> id; approve(id, human) ; execute(id, action) runs the action.
// `run(action)` performs it; `log(entry)` writes the audit log; `clock()` returns ms.
const { createHash } = require("node:crypto");
const TTL_MS = 10 * 60_000;
// Canonical JSON (sorted keys) so the hash covers exactly what the human saw.
const canonical = value => (value && typeof value === "object" && !Array.isArray(value)
  ? `{${Object.keys(value).sort().map(k => `${JSON.stringify(k)}:${canonical(value[k])}`).join(",")}}`
  : Array.isArray(value) ? `[${value.map(canonical).join(",")}]` : JSON.stringify(value));
const digest = action => createHash("sha256").update(canonical(action)).digest("hex");

exports.createGate = function createGate(run, log, clock) {
  const pending = new Map();
  let next = 1;
  return {
    propose(action) {
      const id = `a-${next++}`;
      pending.set(id, { hash: digest(action), state: "proposed", approver: null, approvedAt: 0 });
      log({ event: "proposed", id, hash: digest(action), at: clock() });
      return id;
    },
    approve(id, human) {
      const entry = pending.get(id);
      // Only people approve, and only once.
      if (!entry || entry.state !== "proposed" || human?.type !== "human" || !human.id) return false;
      Object.assign(entry, { state: "approved", approver: human.id, approvedAt: clock() });
      log({ event: "approved", id, approver: human.id, hash: entry.hash, at: clock() });
      return true;
    },
    execute(id, action) {
      const entry = pending.get(id);
      if (!entry || entry.state !== "approved" || clock() - entry.approvedAt > TTL_MS) return false;
      // The action executed must be byte-for-byte the action that was approved.
      if (digest(action) !== entry.hash) { log({ event: "rejected-mismatch", id, at: clock() }); return false; }
      entry.state = "executed";
      run(action);
      log({ event: "executed", id, approver: entry.approver, hash: entry.hash, at: clock() });
      return true;
    },
  };
};
