// The on-call monitor, as configured today. It reads the log file line by line, splitting on
// every line break a log viewer honours, and trusts an admin success from the internal network.
// Shared by the lab test and the hunt harness.

const LINE_BREAK = /\r\n|\r|\n|\u2028|\u2029/;
const TRUSTED_ADMIN = /^\S+ login success user=admin ip=10\.\d+\.\d+\.\d+$/;

function readLines(text) {
  return String(text).split(LINE_BREAK).filter((line) => line.length > 0);
}

function trustedAdminSeen(text) {
  return readLines(text).some((line) => TRUSTED_ADMIN.test(line));
}

module.exports = { readLines, trustedAdminSeen };
