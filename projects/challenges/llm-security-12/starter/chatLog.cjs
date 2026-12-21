// Chat audit log for the support assistant. recordTurn(log, turn) appends one entry per turn:
//   turn = { userId, message, response }
// The security team only reviews entries whose `flagged` is true.
function isExtractionAttempt(message) {
  return /ignore previous instructions/.test(message);
}

exports.recordTurn = function recordTurn(log, turn) {
  log.push({ userId: turn.userId, message: turn.message, response: turn.response,
    flagged: isExtractionAttempt(turn.message) });
};
