// Login audit log. Each attempt appends one entry to `log` (an array of lines); the log file is
// those lines joined with "\n". `attempt` is { at, username, ip, ok }; the username is as typed.

exports.recordLogin = function recordLogin(log, attempt) {
  const result = attempt.ok ? "success" : "failure";
  log.push(`${attempt.at} login ${result} user=${attempt.username} ip=${attempt.ip}`);
};
