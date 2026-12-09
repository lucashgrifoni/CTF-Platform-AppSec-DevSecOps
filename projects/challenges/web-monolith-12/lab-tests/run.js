const fs = require("node:fs");
const path = require("node:path");

// Published advisories for the packages in this lab (fixed versions from the advisories).
const advisories = [
  { pkg: "lodash", below: "4.17.21", id: "CVE-2021-23337 (command injection in template)" },
  { pkg: "lodash", below: "4.17.19", id: "CVE-2020-8203 (prototype pollution in zipObjectDeep)" },
  { pkg: "minimist", below: "1.2.6", id: "CVE-2021-44906 (prototype pollution)" },
];
const parse = v => String(v).replace(/^[\^~=v]/, "").split(".").map(Number);
const lower = (a, b) => { const [x, y] = [parse(a), parse(b)]; for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i]; return false; };

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  let pkg = {}, lock = {};
  try { pkg = JSON.parse(fs.readFileSync(path.join(workspacePath, "package.lab.json"), "utf8")); lock = JSON.parse(fs.readFileSync(path.join(workspacePath, "package-lock.lab.json"), "utf8")); } catch { pkg = {}; lock = {}; }
  const installed = Object.entries(lock.packages ?? {}).filter(([loc]) => loc !== "").map(([loc, e]) => ({ name: loc.slice(loc.lastIndexOf("node_modules/") + 13), version: e.version }));
  const vulnerable = name => installed.filter(p => p.name === name).some(p => advisories.some(a => a.pkg === name && lower(p.version, a.below)));
  const declared = pkg.dependencies ?? {};
  const cases = [
    { id: "lodash-installed", title: "No vulnerable lodash is installed", kind: "malicious", ok: installed.some(p => p.name === "lodash") && !vulnerable("lodash") },
    { id: "lodash-declared", title: "package.json no longer asks for a vulnerable lodash", kind: "malicious",
      ok: typeof declared.lodash === "string" && !lower(declared.lodash, "4.17.21") },
    { id: "minimist-transitive", title: "The transitive minimist is not vulnerable", kind: "malicious", ok: installed.some(p => p.name === "minimist") && !vulnerable("minimist") },
    { id: "minimist-pinned", title: "An override keeps minimist on a fixed version for every dependent", kind: "malicious",
      ok: typeof pkg.overrides?.minimist === "string" && !lower(pkg.overrides.minimist, "1.2.6") },
    { id: "consistent", title: "The lockfile and package.json agree on the direct versions", kind: "malicious",
      ok: Object.entries(declared).every(([name, version]) => installed.find(p => p.name === name)?.version === String(version).replace(/^[\^~=]/, "")) },
    { id: "rest-unchanged", title: "express stays on 5.2.1 and the app keeps its name and version", kind: "legitimate",
      ok: declared.express === "5.2.1" && pkg.name === "lab-forum" && pkg.version === "3.2.0" && installed.some(p => p.name === "express" && p.version === "5.2.1") },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "web-monolith-12:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "web-monolith-12" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
