// Password rules for new passwords in the lab app. Returns { ok, reason }.
// user: { username, email }. breached: Set of known-breached passwords.
// Follows NIST SP 800-63B: length and blocklists, no composition rules, no truncation.
const MIN = 12;
const MAX = 128;

exports.checkPassword = function checkPassword(password, user, breached) {
  if (typeof password !== "string") return { ok: false, reason: "invalid" };
  const length = [...password.normalize("NFC")].length; // count characters, not UTF-16 units
  if (length < MIN) return { ok: false, reason: `at least ${MIN} characters` };
  if (length > MAX) return { ok: false, reason: `at most ${MAX} characters` };
  const lower = password.toLowerCase();
  if (breached.has(password) || breached.has(lower)) return { ok: false, reason: "appears in a list of breached passwords" };
  const identifiers = [user?.username, String(user?.email ?? "").split("@")[0]].filter(id => typeof id === "string" && id.length >= 3);
  if (identifiers.some(id => lower.includes(id.toLowerCase()))) return { ok: false, reason: "contains your username or email" };
  if (/^(.)\1+$/.test(password)) return { ok: false, reason: "a single repeated character" };
  return { ok: true };
};
