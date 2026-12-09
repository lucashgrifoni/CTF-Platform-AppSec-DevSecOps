// Formats one request event as a JSON log line for the lab API.
// Sensitive fields are replaced at any depth, and secrets inside free text are masked.
const sensitiveKeys = /^(password|passwd|secret|token|access_?token|refresh_?token|api_?key|authorization|cookie|set-cookie|card_?number|cvv)$/i;
const textPatterns = [
  [/\b(bearer|basic)\s+[A-Za-z0-9._~+\/=-]+/gi, "$1 [REDACTED]"],
  [/([?&](?:token|access_token|api_key|password)=)[^&\s]*/gi, "$1[REDACTED]"],
  [/\b(?:\d[ -]?){12,18}\d\b/g, "[REDACTED-PAN]"],
];

function scrubText(text) {
  return textPatterns.reduce((out, [pattern, replacement]) => out.replace(pattern, replacement), text);
}

function scrub(value, depth = 0) {
  if (depth > 8) return "[TRUNCATED]";
  if (typeof value === "string") return scrubText(value);
  if (Array.isArray(value)) return value.map(item => scrub(item, depth + 1));
  if (value && typeof value === "object") {
    const out = {};
    for (const [key, item] of Object.entries(value)) {
      out[key] = sensitiveKeys.test(key) ? "[REDACTED]" : scrub(item, depth + 1);
    }
    return out;
  }
  return value;
}

exports.formatLog = function formatLog(event) {
  return JSON.stringify(scrub(event));
};
