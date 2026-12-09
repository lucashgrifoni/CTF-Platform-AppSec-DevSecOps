// Password rules for new passwords in the lab app. Returns { ok, reason }.
// user: { username, email }. breached: Set of known-breached passwords.
exports.checkPassword = function checkPassword(password, user, breached) {
  const pw = String(password).slice(0, 16); // the old database column held 16 characters
  if (pw.length < 8) return { ok: false, reason: "too short" };
  if (!/[A-Z]/.test(pw) || !/[0-9]/.test(pw)) return { ok: false, reason: "needs an upper-case letter and a digit" };
  return { ok: true };
};
