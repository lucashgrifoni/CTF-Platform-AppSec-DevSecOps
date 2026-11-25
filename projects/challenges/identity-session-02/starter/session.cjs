// Offline transition record. No credentials are checked or sessions stored here.
exports.completeLoginWithSession = function completeLoginWithSession(previousId, accepted, reservedId) {
  if (!accepted) return { ok: false };
  return { ok: true, sessionId: previousId, retire: null };
};
