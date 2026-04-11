/**
 * Lab-only: logs sem correlation para reconstrução de incident timeline (educational).
 * Contrast with observability-10: centralize logs, normalize timestamps, automate timeline reconstruction.
 */

module.exports = {
  incidentTimelineEnabled: false,       // should be true
  auditCorrelationEnabled: false,       // should link all events by correlation ID
  timestampsNormalized: false,          // all services must use UTC ISO-8601
  centralizedLogStorage: false,         // should aggregate in SIEM or log platform
  timelineReconstructionAutomated: false, // should allow querying: "all events for incident X"
  retentionForForensics: null,          // should be >= 1 year for incident investigation
};
