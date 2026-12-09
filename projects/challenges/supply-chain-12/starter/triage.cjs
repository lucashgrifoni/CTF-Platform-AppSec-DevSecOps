// Incident triage: which services ship a compromised package version?
// advisory: { package, affected: "<range>", fixed }   e.g. affected ">=4.2.0 <4.2.3"
// services: [{ name, lock: { packages: { "node_modules/x": { version }, ... } } }]
// Returns [{ service, version, path }] for every affected installation.
exports.affectedServices = function affectedServices(advisory, services) {
  const hits = [];
  for (const service of services) {
    const entry = service.lock.packages[`node_modules/${advisory.package}`];
    if (entry && advisory.affected.includes(entry.version)) {
      hits.push({ service: service.name, version: entry.version, path: `node_modules/${advisory.package}` });
    }
  }
  return hits;
};
