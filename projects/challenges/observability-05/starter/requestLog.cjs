// Request wrapper for the lab API: every log line of a request carries its request ID.
// `sink(line)` receives one text line per log entry.
let counter = 0;

exports.handleRequest = function handleRequest(req, handler, sink) {
  const requestId = req.headers["x-request-id"] || String(++counter);
  const log = message => sink(`${new Date().toISOString()} [${requestId}] ${message}`);
  log(`start ${req.method} ${req.path}`);
  const status = handler({ requestId, log });
  log(`end ${status}`);
  return { status, headers: { "x-request-id": requestId } };
};
