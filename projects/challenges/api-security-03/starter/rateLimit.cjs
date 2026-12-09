// Rate limiting for the lab public API: 10 requests per minute per client.
// req: { headers, remoteAddress }  (headers are lower-case). now: ms.
// Returns { allowed, status, headers }.
exports.createRateLimiter = function createRateLimiter() {
  const hits = new Map();
  return function check(req, now) {
    const client = req.headers["x-forwarded-for"] || req.remoteAddress;
    const recent = (hits.get(client) ?? []).filter(t => now - t < 60_000);
    if (recent.length >= 10) return { allowed: false, status: 429, headers: {} };
    recent.push(now);
    hits.set(client, recent);
    return { allowed: true, status: 200, headers: {} };
  };
};
