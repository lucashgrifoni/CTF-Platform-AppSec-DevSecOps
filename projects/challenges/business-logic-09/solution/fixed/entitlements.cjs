// Feature access for the lab SaaS. Plans: "free", "pro", "enterprise".
const required = new Map([
  ["export-csv", "free"],
  ["api-access", "pro"],
  ["sso", "enterprise"],
  ["audit-log", "enterprise"],
]);
const rank = new Map([["free", 0], ["pro", 1], ["enterprise", 2]]);

// account: { plan, status, trialEndsAt }  (trialEndsAt is a timestamp in ms or null)
// now: current time in ms
exports.canUse = function canUse(account, feature, now) {
  const needed = required.get(feature);
  const plan = rank.get(account?.plan);
  if (needed === undefined || plan === undefined || account.status !== "active") return false;
  // A trial grants its plan only until it ends; afterwards the account is treated as free.
  const trialOver = account.trialEndsAt != null && !(now < account.trialEndsAt);
  const effective = trialOver ? rank.get("free") : plan;
  return effective >= rank.get(needed);
};
