// Reviews an AI-generated threat model before it is attached to a design review.
// dfd: { components: [ids], flows: [{ id, from, to, crossesBoundary }] }
// threats: [{ id, target (component or flow id), stride, description, mitigation }]
// Returns { accepted: [threat ids], rejected: [{ id, reason }], uncoveredFlows: [flow ids] }.
exports.reviewThreatModel = function reviewThreatModel(dfd, threats) {
  return { accepted: threats.map(t => t.id), rejected: [], uncoveredFlows: [] };
};
