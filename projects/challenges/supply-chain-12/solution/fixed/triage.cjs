// Incident triage: which services ship a compromised package version?
// advisory: { package, affected: "<range>", fixed }   e.g. affected ">=4.2.0 <4.2.3"
// services: [{ name, lock: { packages: { "node_modules/x": { version }, ... } } }]
// Returns [{ service, version, path }] for every affected installation.
const parse = version => {
  const match = String(version).match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/);
  return match ? { nums: [Number(match[1]), Number(match[2]), Number(match[3])], pre: match[4] ?? null } : null;
};
function compare(a, b) {
  for (let i = 0; i < 3; i++) if (a.nums[i] !== b.nums[i]) return a.nums[i] - b.nums[i];
  if (a.pre === b.pre) return 0;
  if (a.pre === null) return 1; // 1.0.0 is newer than 1.0.0-beta
  if (b.pre === null) return -1;
  return a.pre < b.pre ? -1 : 1;
}
// Supports "a || b" alternatives of space-separated comparators (>=, >, <=, <, =, bare version).
function satisfies(version, range) {
  const v = parse(version);
  if (!v) return false;
  return String(range).split("||").some(alternative => alternative.trim().split(/\s+/).filter(Boolean).every(comparator => {
    const match = comparator.match(/^(>=|<=|>|<|=)?(.+)$/);
    const target = parse(match[2]);
    if (!target) return false;
    const c = compare(v, target);
    return { ">=": c >= 0, "<=": c <= 0, ">": c > 0, "<": c < 0, "=": c === 0, undefined: c === 0 }[match[1]];
  }));
}

exports.affectedServices = function affectedServices(advisory, services) {
  const hits = [];
  const suffix = `node_modules/${advisory.package}`;
  for (const service of services) {
    // The package can sit at any depth: node_modules/a/node_modules/<package>.
    for (const [location, entry] of Object.entries(service.lock?.packages ?? {})) {
      if (location !== suffix && !location.endsWith(`/${suffix}`)) continue;
      if (satisfies(entry.version, advisory.affected)) hits.push({ service: service.name, version: entry.version, path: location });
    }
  }
  return hits;
};
