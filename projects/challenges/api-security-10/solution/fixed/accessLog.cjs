// Access log entry for the lab API, built after each request.
// req: { method, path, query, headers, body }, res: { status, body }, ms: duration.
const keepHeaders = ["user-agent", "content-type", "content-length", "x-request-id"];
const sensitiveRoutes = [/^\/api\/login$/, /^\/api\/users\/[^/]+\/password$/, /^\/api\/payments/, /^\/api\/tokens/];
const sensitiveParams = /^(token|access_token|api_key|key|password|code|signature|sig)$/i;
const MAX_BODY = 1024;

function body(value) {
  if (value === undefined) return undefined;
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return text.length > MAX_BODY ? `${text.slice(0, MAX_BODY)}...[truncated ${text.length - MAX_BODY} chars]` : text;
}

exports.accessLogEntry = function accessLogEntry(req, res, ms) {
  const headers = {};
  for (const name of keepHeaders) if (req.headers?.[name] !== undefined) headers[name] = req.headers[name];
  const query = {};
  for (const [name, value] of Object.entries(req.query ?? {})) query[name] = sensitiveParams.test(name) ? "[REDACTED]" : value;
  const sensitive = sensitiveRoutes.some(pattern => pattern.test(String(req.path)));
  return {
    method: req.method,
    path: req.path,
    query,
    headers,
    // Bodies are kept only for ordinary routes, truncated; responses are never logged.
    requestBody: sensitive ? "[OMITTED: sensitive route]" : body(req.body),
    status: res.status,
    ms,
  };
};
