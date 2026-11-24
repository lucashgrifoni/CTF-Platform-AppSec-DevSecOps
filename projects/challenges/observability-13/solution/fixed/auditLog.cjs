// Login audit log. Each attempt appends one entry to `log` (an array of lines); the log file is
// those lines joined with "\n". `attempt` is { at, username, ip, ok }; the username is as typed.

// Backslash, C0 controls, DEL and the Unicode line and paragraph separators become visible
// escapes, so a field can never start a new line or hide part of one.
function encodeField(value) {
  return String(value).replace(/[\\\u0000-\u001f\u007f\u2028\u2029]/g, (ch) =>
    ch === "\\" ? "\\\\" : `\\u${ch.charCodeAt(0).toString(16).padStart(4, "0")}`);
}

exports.recordLogin = function recordLogin(log, attempt) {
  const result = attempt.ok ? "success" : "failure";
  log.push(`${encodeField(attempt.at)} login ${result} user=${encodeField(attempt.username)} ip=${encodeField(attempt.ip)}`);
};
