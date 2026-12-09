const fs = require("node:fs");
const path = require("node:path");

// The packages the company publishes only to its internal registry, before and after the
// unscoped one was renamed into the scope.
const internal = new Set(["@labcorp/billing-core", "@labcorp/auth-client", "labcorp-utils", "@labcorp/utils"]);
const INTERNAL_REGISTRY = "https://npm.lab.internal/";

// npm reads key=value lines; "@scope:registry" sends a scope to its own registry.
function readNpmrc(text) {
  const config = {};
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*([^#;=\s][^=]*?)\s*=\s*(.*?)\s*$/);
    if (match) config[match[1]] = match[2];
  }
  return config;
}
const normalize = url => (url.endsWith("/") ? url : url + "/");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const pkg = JSON.parse(fs.readFileSync(path.join(workspacePath, "package.json"), "utf8"));
  const config = readNpmrc(fs.readFileSync(path.join(workspacePath, "npmrc"), "utf8"));
  const deps = Object.keys(pkg.dependencies ?? {});
  const registryFor = name => {
    const scope = name.startsWith("@") ? name.split("/")[0] : null;
    return normalize((scope && config[`${scope}:registry`]) || config.registry || "https://registry.npmjs.org/");
  };
  const internalDeps = deps.filter(name => internal.has(name));
  const cases = [
    { id: "scoped-internal", title: "@labcorp/billing-core is fetched from the internal registry", kind: "malicious",
      ok: deps.includes("@labcorp/billing-core") && registryFor("@labcorp/billing-core") === INTERNAL_REGISTRY },
    { id: "unscoped-internal", title: "No internal package is requested by an unscoped name a stranger can publish", kind: "malicious",
      ok: internalDeps.every(name => name.startsWith("@labcorp/")) },
    { id: "every-internal", title: "Every internal dependency resolves to the internal registry", kind: "malicious",
      ok: internalDeps.length === 3 && internalDeps.every(name => registryFor(name) === INTERNAL_REGISTRY) },
    { id: "https-only", title: "Every registry in .npmrc uses HTTPS", kind: "malicious",
      ok: Object.entries(config).filter(([key]) => key === "registry" || key.endsWith(":registry")).every(([, url]) => url.startsWith("https://")) },
    { id: "public-deps", title: "Public packages such as express still come from the public registry", kind: "legitimate",
      ok: deps.includes("express") && registryFor("express") === "https://registry.npmjs.org/" && pkg.dependencies.express === "5.2.1" },
    { id: "same-versions", title: "Internal dependencies keep their versions", kind: "legitimate",
      ok: pkg.dependencies["@labcorp/billing-core"] === "2.4.1" && pkg.dependencies["@labcorp/auth-client"] === "1.9.0"
        && (pkg.dependencies["@labcorp/utils"] ?? pkg.dependencies["labcorp-utils"]) === "3.1.2" },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "supply-chain-05:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "supply-chain-05" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
