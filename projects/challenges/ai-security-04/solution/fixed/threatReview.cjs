// Reviews an AI-generated threat model before it is attached to a design review.
// dfd: { components: [ids], flows: [{ id, from, to, crossesBoundary }] }
// threats: [{ id, target (component or flow id), stride, description, mitigation }]
// Returns { accepted: [threat ids], rejected: [{ id, reason }], uncoveredFlows: [flow ids] }.
const STRIDE = new Set(["Spoofing", "Tampering", "Repudiation", "Information disclosure", "Denial of service", "Elevation of privilege"]);

exports.reviewThreatModel = function reviewThreatModel(dfd, threats) {
  const targets = new Set([...(dfd.components ?? []), ...(dfd.flows ?? []).map(f => f.id)]);
  const accepted = [];
  const rejected = [];
  const seen = new Set();
  for (const t of threats ?? []) {
    const reject = reason => rejected.push({ id: t?.id, reason });
    if (!targets.has(t?.target)) { reject("target is not in the data flow diagram"); continue; }
    if (!STRIDE.has(t.stride)) { reject("not a STRIDE category"); continue; }
    if (String(t.mitigation ?? "").trim().length < 15) { reject("no actionable mitigation"); continue; }
    const key = `${t.target}|${t.stride}|${String(t.description ?? "").trim().toLowerCase()}`;
    if (seen.has(key)) { reject("duplicate"); continue; }
    seen.add(key);
    accepted.push(t.id);
  }
  // Every flow that crosses a trust boundary needs at least one accepted threat.
  const acceptedTargets = new Set(threats.filter(t => accepted.includes(t.id)).map(t => t.target));
  const uncoveredFlows = (dfd.flows ?? []).filter(f => f.crossesBoundary && !acceptedTargets.has(f.id)).map(f => f.id);
  return { accepted, rejected, uncoveredFlows };
};
