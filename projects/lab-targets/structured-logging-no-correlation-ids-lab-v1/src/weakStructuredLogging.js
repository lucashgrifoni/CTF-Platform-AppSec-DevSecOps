/**
 * Lab-only: logging não-estruturado e sem correlation IDs (educational).
 * Contrast with observability-05: use structured JSON logging, propagate correlation IDs across services.
 */

module.exports = {
  structuredLogging: false,        // should emit JSON with standard fields
  correlationIdEnabled: false,     // should propagate X-Correlation-ID / trace_id
  correlationIdHeader: null,       // should be "X-Correlation-ID" or "traceparent"
  correlationIdInAllLogs: false,   // every log line must include the correlation ID
  logFormat: "plaintext",          // should be "json"
  serviceNameTagged: false,        // should include service name in every log entry
};
