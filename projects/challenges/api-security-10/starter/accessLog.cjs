// Access log entry for the lab API, built after each request.
// req: { method, path, query, headers, body }, res: { status, body }, ms: duration.
exports.accessLogEntry = function accessLogEntry(req, res, ms) {
  return {
    method: req.method,
    path: req.path,
    query: req.query,
    headers: req.headers,
    requestBody: req.body,
    status: res.status,
    responseBody: res.body,
    ms,
  };
};
