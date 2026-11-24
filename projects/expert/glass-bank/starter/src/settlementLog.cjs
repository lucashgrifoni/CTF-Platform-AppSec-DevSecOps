// Settlement service log. `startupLines(config)` is written when the service starts;
// `requestLine(entry)` for each call. Staff and service accounts can read the log.

exports.startupLines = function startupLines(config) {
  return [
    "settlement service starting",
    `config: ${JSON.stringify(config)}`,
    "settlement service ready",
  ];
};

exports.requestLine = function requestLine(entry) {
  return `${entry.at} ${entry.caller} ${entry.method} ${entry.path} -> ${entry.status}`;
};
