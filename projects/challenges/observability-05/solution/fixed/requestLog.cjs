// Request wrapper for the lab API: every log line of a request carries its request ID.
// `sink(line)` receives one JSON line per log entry.
const { randomUUID } = require("node:crypto");

// Accept a caller's ID only if it is short and made of safe characters; otherwise make one.
const safeId = /^[A-Za-z0-9-]{8,64}$/;

exports.handleRequest = function handleRequest(req, handler, sink) {
  const incoming = req.headers["x-request-id"];
  const requestId = typeof incoming === "string" && safeId.test(incoming) ? incoming : randomUUID();
  // JSON escapes control characters, so a message cannot start a forged line.
  const log = message => sink(JSON.stringify({ at: new Date().toISOString(), requestId, message: String(message) }));
  log(`start ${req.method} ${req.path}`);
  const status = handler({ requestId, log });
  log(`end ${status}`);
  return { status, headers: { "x-request-id": requestId } };
};
