// Formats one request event as a JSON log line for the lab API.
exports.formatLog = function formatLog(event) {
  return JSON.stringify(event);
};
