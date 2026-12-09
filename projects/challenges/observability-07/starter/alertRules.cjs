// Alert rules over the lab identity provider's audit events (oldest first).
// event: { type, actor, target, at, country?, role? }
// Returns alerts: [{ rule, actor, at }].
exports.evaluate = function evaluate(events) {
  const alerts = [];
  for (const event of events) {
    if (event.type === "user.deleted") alerts.push({ rule: "user-deleted", actor: event.actor, at: event.at });
  }
  return alerts;
};
