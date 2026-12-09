// Alert rules over the lab identity provider's audit events (oldest first).
// event: { type, actor, target, at, country?, role? }
// Returns alerts: [{ rule, actor, at }].
const TEN_MINUTES = 10 * 60_000;
const privileged = new Set(["admin", "owner", "billing-admin"]);

exports.evaluate = function evaluate(events) {
  const alerts = [];
  const raise = (rule, event) => alerts.push({ rule, actor: event.actor, at: event.at });
  const lastLogin = new Map(); // actor -> { country, at, newCountry }
  const seenCountries = new Map(); // actor -> Set of countries
  for (const event of events) {
    if (event.type === "user.deleted") raise("user-deleted", event);
    if (event.type === "role.granted" && privileged.has(event.role)) raise("privileged-role-granted", event);
    if (event.type === "mfa.disabled") raise("mfa-disabled", event);
    if (event.type === "apikey.created" && privileged.has(event.role)) raise("admin-api-key", event);
    if (event.type === "auditlog.disabled") raise("audit-disabled", event);
    if (event.type === "login.success") {
      const known = seenCountries.get(event.actor) ?? new Set();
      lastLogin.set(event.actor, { at: event.at, newCountry: known.size > 0 && !known.has(event.country) });
      known.add(event.country);
      seenCountries.set(event.actor, known);
    }
    // Account takeover pattern: a login from a new country followed soon by a password or email change.
    if (["password.changed", "email.changed"].includes(event.type)) {
      const login = lastLogin.get(event.actor);
      if (login?.newCountry && event.at - login.at <= TEN_MINUTES) raise("new-country-then-credential-change", event);
    }
  }
  return alerts;
};
