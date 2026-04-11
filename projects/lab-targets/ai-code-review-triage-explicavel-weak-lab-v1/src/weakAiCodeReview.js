'use strict';
// Weak: AI code review triage not explicável
const codeReviewConfig = {
  explicitavelOutput: false,        // no rationale provided
  confidenceScores: false,
  triageReasoning: null,
  evidenceAttached: false,
  reproducibleFindings: false,
  auditTrail: false,
  humanReviewGate: false,
  reviewOutputSchema: null,
};

function triageFinding(finding) {
  // Weak: returns verdict without explicável reasoning
  return { verdict: 'fail', severity: 'high' };
}

module.exports = { codeReviewConfig, triageFinding };
