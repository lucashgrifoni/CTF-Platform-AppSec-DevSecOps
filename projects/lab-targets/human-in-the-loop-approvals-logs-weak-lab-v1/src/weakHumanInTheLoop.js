'use strict';
// Weak: in the human-in-the-loop approvals or logs
const humanInLoopConfig = {
  humanApprovalRequired: false,    // AI acts autonomously
  approvalsWorkflow: null,
  logsEnabled: false,              // in the audit logs for the loop
  decisionAuditTrail: false,
  highRiskActionGate: false,
  escalationPolicy: null,
  reviewTimeout: null,
  autoApproveAll: true,            // all AI actions auto-approved
};

module.exports = { humanInLoopConfig };
