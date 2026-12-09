// Dependency review for pull requests. `changes` lists added or updated packages:
// { name, version, previousVersion?, license, advisories: [{ id, severity }], publishedAt, scorecard }
// Returns { allowed, reasons }.
exports.review = function review(changes, now) {
  const reasons = [];
  for (const change of changes) {
    if (change.advisories.some(a => a.severity === "critical")) reasons.push(`${change.name}: critical advisory`);
  }
  return { allowed: reasons.length === 0, reasons };
};
