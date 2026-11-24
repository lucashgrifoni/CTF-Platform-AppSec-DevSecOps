exports.completeLoginWithSession = function completeLoginWithSession(previousId, accepted, reservedId) {
  if (accepted !== true || typeof reservedId !== "string" || !reservedId.trim() || reservedId === previousId) {
    return { ok: false };
  }
  return { ok: true, sessionId: reservedId, retire: previousId };
};
