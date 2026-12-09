// Rate limiting for the lab public API: 10 requests per minute per client.
// req: { headers, remoteAddress }  (headers are lower-case). now: ms.
// Returns { allowed, status, headers }.
const TRUSTED_PROXY = "10.0.0.5"; // the load balancer, the only hop allowed to set X-Forwarded-For
const LIMIT = 10;
const WINDOW = 60_000;

// The client is identified by its API key when it sends one; otherwise by its address.
// X-Forwarded-For is read only when the request comes from our proxy, and only its last
// entry: the one the proxy itself appended. Anything before it came from the client.
function clientKey(req) {
  const apiKey = req.headers["x-api-key"];
  if (typeof apiKey === "string" && /^[A-Za-z0-9_-]{16,64}$/.test(apiKey)) return `key:${apiKey}`;
  if (req.remoteAddress === TRUSTED_PROXY) {
    const hops = String(req.headers["x-forwarded-for"] ?? "").split(",").map(s => s.trim()).filter(Boolean);
    if (hops.length > 0) return `ip:${hops[hops.length - 1]}`;
  }
  return `ip:${req.remoteAddress}`;
}

exports.createRateLimiter = function createRateLimiter() {
  const hits = new Map();
  return function check(req, now) {
    const key = clientKey(req);
    const recent = (hits.get(key) ?? []).filter(t => now - t < WINDOW);
    if (recent.length >= LIMIT) {
      hits.set(key, recent);
      const retryAfter = Math.max(1, Math.ceil((recent[0] + WINDOW - now) / 1000));
      return { allowed: false, status: 429, headers: { "retry-after": String(retryAfter) } };
    }
    recent.push(now);
    hits.set(key, recent);
    return { allowed: true, status: 200, headers: { "ratelimit-remaining": String(LIMIT - recent.length) } };
  };
};
