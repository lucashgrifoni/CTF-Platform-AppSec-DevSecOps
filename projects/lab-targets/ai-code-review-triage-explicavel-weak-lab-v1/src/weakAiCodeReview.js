'use strict';
// Weak: AI code review triage not explainable
const codeReviewConfig = {
  explicitvelOutput: false,        // in the rationale provided
  confidenceScores: false,
  triageReasoning: null,
  evidenceAttached: false,
  reproducibleFindings: false,
  auditTrail: false,
  humanReviewGate: false,
  reviewOutputSchema: null,
};

function triageFinding(finding) {
  // Weak: returns verdict without explainable reasoning
  return { verdict: 'fail', severity: 'high' };
}

module.exports = { codeReviewConfig, triageFinding };
