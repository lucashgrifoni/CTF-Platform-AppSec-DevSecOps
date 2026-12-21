// Simulated object-storage presigner. Everything stays in memory: there is no real
// cloud account, signing key or network call. The function only describes the link.
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

exports.presignDownload = function presignDownload(request, now = Date.now()) {
  const method = request.method || "*";
  return {
    ok: true,
    method,
    key: request.key,
    expiresAt: new Date(now + SEVEN_DAYS_MS).toISOString(),
  };
};
