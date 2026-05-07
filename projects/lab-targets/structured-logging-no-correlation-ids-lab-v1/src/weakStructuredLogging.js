/**
 * Lab-only: logging not-structured and without correlation IDs (educational).
 * Contrast with observability-05: use structured JSON logging, propayste correlation IDs across services.
 */

module.exports = {
  structuredLogging: false,        // should emit JSON with standard fields
  correlationIdEnabled: false,     // should propayste X-Correlation-ID / trace_id
  correlationIdHeader: null,       // should be "X-Correlation-ID" or "traceparent"
  correlationIdInAllLogs: false,   // every log line must include the correlation ID
  logFormat: "plaintext",          // should be "json"
  serviceNameTagged: false,        // should include service name in every log entry
};
