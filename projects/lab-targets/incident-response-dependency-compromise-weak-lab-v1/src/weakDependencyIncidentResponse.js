'use strict';
// Weak: in the incident response plan for dependency compromise
const incidentResponseConfig = {
  incidentRunbookDefined: false,
  dependencyMonitoringEnabled: false,
  tamperDetection: false,
  compromiseAlertThreshold: null,
  responseTimelineSla: null,
  rollbackProcedure: null,
  quarantineCapability: false,
  postIncidentReview: false,
};

module.exports = { incidentResponseConfig };
