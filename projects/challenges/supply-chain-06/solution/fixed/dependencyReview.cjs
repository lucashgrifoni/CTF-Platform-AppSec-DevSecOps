// Dependency review for pull requests. `changes` lists added or updated packages:
// { name, version, previousVersion?, license, advisories: [{ id, severity }], publishedAt, scorecard }
// Returns { allowed, reasons }.
const allowedLicenses = new Set(["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "0BSD"]);
const COOLDOWN_MS = 72 * 60 * 60 * 1000;
const MIN_SCORECARD = 4;

const parts = version => String(version).split(/[.+-]/).slice(0, 3).map(Number);
function older(a, b) {
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i];
  return false;
}

exports.review = function review(changes, now) {
  const reasons = [];
  for (const change of changes ?? []) {
    const label = `${change.name}@${change.version}`;
    for (const advisory of change.advisories ?? []) {
      if (["critical", "high"].includes(String(advisory.severity).toLowerCase())) reasons.push(`${label}: ${advisory.severity} advisory ${advisory.id}`);
    }
    if (!allowedLicenses.has(change.license)) reasons.push(`${label}: license ${change.license ?? "missing"} is not on the allow list`);
    const published = Date.parse(change.publishedAt);
    if (!Number.isFinite(published) || now - published < COOLDOWN_MS) reasons.push(`${label}: published less than 72 hours ago`);
    if (change.previousVersion && older(change.version, change.previousVersion)) reasons.push(`${label}: downgrade from ${change.previousVersion}`);
    if (!(typeof change.scorecard === "number" && change.scorecard >= MIN_SCORECARD)) reasons.push(`${label}: OpenSSF Scorecard below ${MIN_SCORECARD}`);
  }
  return { allowed: reasons.length === 0, reasons };
};
