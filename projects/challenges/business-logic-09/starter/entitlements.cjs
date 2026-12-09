// Feature access for the lab SaaS. Plans: "free", "pro", "enterprise".
const required = {
  "export-csv": "free",
  "api-access": "pro",
  "sso": "enterprise",
  "audit-log": "enterprise",
};

// account: { plan, status, trialEndsAt }  (trialEndsAt is a timestamp in ms or null)
// now: current time in ms
exports.canUse = function canUse(account, feature, now) {
  const needed = required[feature];
  if (!needed) return false;
  return account.plan >= needed;
};
