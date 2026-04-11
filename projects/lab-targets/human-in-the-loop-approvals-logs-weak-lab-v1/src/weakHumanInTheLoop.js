'use strict';
// Weak: no human-in-the-loop approvals or logs
const humanInLoopConfig = {
  humanApprovalRequired: false,    // AI acts autonomously
  approvalsWorkflow: null,
  logsEnabled: false,              // no audit logs for the loop
  decisionAuditTrail: false,
  highRiskActionGate: false,
  escalationPolicy: null,
  reviewTimeout: null,
  autoApproveAll: true,            // all AI actions auto-approved
};

module.exports = { humanInLoopConfig };
