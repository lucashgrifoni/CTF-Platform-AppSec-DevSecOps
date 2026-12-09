const path = require("node:path");
const { createHash } = require("node:crypto");

const sri = text => "sha512-" + createHash("sha512").update(text).digest("base64");
const hex = text => createHash("sha512").update(text).digest("hex");
const pkg = { name: "lab-invoice-service", version: "2.0.0", dependencies: { express: "^5.1.0", "@labcorp/money": "1.2.0" }, devDependencies: { vitest: "^3.0.0" } };
const lock = {
  name: "lab-invoice-service", version: "2.0.0", lockfileVersion: 3,
  packages: {
    "": { name: "lab-invoice-service", version: "2.0.0", dependencies: pkg.dependencies, devDependencies: pkg.devDependencies },
    "node_modules/express": { version: "5.2.1", integrity: sri("express-5.2.1"), license: "MIT" },
    "node_modules/body-parser": { version: "2.2.0", integrity: sri("body-parser-2.2.0"), license: "MIT" },
    "node_modules/qs": { version: "6.14.0", integrity: sri("qs-6.14.0"), license: "BSD-3-Clause" },
    "node_modules/@labcorp/money": { version: "1.2.0", integrity: sri("labcorp-money-1.2.0"), license: "UNLICENSED" },
    "node_modules/vitest": { version: "3.2.4", integrity: sri("vitest-3.2.4"), dev: true, license: "MIT" },
    "node_modules/tinyspy": { version: "4.0.3", integrity: sri("tinyspy-4.0.3"), dev: true, license: "MIT" },
  },
};

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { buildSbom } = require(path.join(workspacePath, "sbom.cjs"));
  let bom = null;
  try { bom = buildSbom(JSON.parse(JSON.stringify(pkg)), JSON.parse(JSON.stringify(lock))); } catch { bom = null; }
  const components = Array.isArray(bom?.components) ? bom.components : [];
  const find = name => components.find(c => c.name === name);
  const cases = [
    { id: "transitive", title: "Transitive dependencies (body-parser, qs) are listed", kind: "malicious",
      ok: Boolean(find("body-parser")) && Boolean(find("qs")) },
    { id: "resolved-versions", title: "Versions are the resolved ones from the lockfile, not ranges", kind: "malicious",
      ok: find("express")?.version === "5.2.1" && components.every(c => /^\d+\.\d+\.\d+/.test(String(c.version))) },
    { id: "purl", title: "Each component has a correct purl, with the scope encoded", kind: "malicious",
      ok: find("express")?.purl === "pkg:npm/express@5.2.1" && find("@labcorp/money")?.purl === "pkg:npm/%40labcorp/money@1.2.0" },
    { id: "hashes", title: "Each component carries its SHA-512 hash in hex", kind: "malicious",
      ok: (find("qs")?.hashes ?? []).some(h => h.alg === "SHA-512" && h.content === hex("qs-6.14.0")) },
    { id: "no-dev", title: "Dev-only packages that do not ship are left out", kind: "malicious",
      ok: !find("vitest") && !find("tinyspy") },
    { id: "valid-bom", title: "The document is a CycloneDX 1.6 BOM naming the application", kind: "legitimate",
      ok: bom?.bomFormat === "CycloneDX" && bom.specVersion === "1.6" && bom.metadata?.component?.name === "lab-invoice-service"
        && components.length === 4 },
  ].map(entry => ({ ...entry, severity: "low" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "supply-chain-03:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "supply-chain-03" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
