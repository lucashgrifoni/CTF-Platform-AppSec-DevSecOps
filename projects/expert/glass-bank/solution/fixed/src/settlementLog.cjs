// Settlement service log. `startupLines(config)` is written when the service starts;
// `requestLine(entry)` for each call. Staff and service accounts can read the log.

// Only these configuration fields are safe to log; keys, secrets and policy stay out.
const LOGGABLE = ["service", "region", "version"];

exports.startupLines = function startupLines(config) {
  const safe = Object.fromEntries(LOGGABLE.filter((name) => name in config).map((name) => [name, config[name]]));
  return [
    "settlement service starting",
    `config: ${JSON.stringify(safe)}`,
    "settlement service ready",
  ];
};

exports.requestLine = function requestLine(entry) {
  return `${entry.at} ${entry.caller} ${entry.method} ${entry.path} -> ${entry.status}`;
};
