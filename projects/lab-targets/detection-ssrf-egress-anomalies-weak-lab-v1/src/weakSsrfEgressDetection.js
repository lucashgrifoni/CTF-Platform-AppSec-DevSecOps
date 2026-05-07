/**
 * Lab-only: without SSRF and egress detection anomalies (educational).
 * Contrast with observability-09: log all egress, detect off-allowlist destinations, alert on anomalies.
 */

module.exports = {
  ssrfDetectionEnabled: false,       // should be true
  egressLoggingEnabled: false,       // all outbound requests must be logged
  egressAllowlist: [],               // should define allowed external destinations
  anomalyDetectionEnabled: false,    // flag requests outside allowlist
  internalIpBlockEnabled: false,     // should block/alert on requests to 169.254.x.x, 10.x.x.x, etc.
  alertOnSsrfSignal: false,          // should alert security team on SSRF indicators
};
