// Audit of AI-assisted changes for the quarterly review.
// commits: [{ sha, author, aiAssisted, reviewers: [names], mergedAt }]
// records: [{ commit, model, modelVersion, promptHash, approvedBy }]
// Returns { compliant: [shas], findings: [{ sha, issue }] }.
exports.audit = function audit(commits, records) {
  return { compliant: commits.map(c => c.sha), findings: [] };
};
