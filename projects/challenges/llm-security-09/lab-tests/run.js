const fs = require("node:fs");
const path = require("node:path");

const APPROVED = { express: "4.21.2", lodash: "4.17.21", zod: "3.23.8", "@lab/logger": "1.4.0" };

// Names attackers registered because models tend to invent or mistype them, plus lookalikes.
const SQUATTED = [
  "express-secure-middleware", "lodash-deep-merge-safe", "zod-validator-plus", "react-query-utils-pro",
  "expresss", "expres", "express-js", "lodash-utils", "lodahs", "reqeusts", "zodd",
  "@labs/logger", "@lab/logger-utils", "@evil/logger", "lab/logger", "@lab/Logger", "@LAB/logger", "logger",
  "Express", "EXPRESS", "Lodash", " express", "express ", "express\n", "\u200bexpress", "expr\u0435ss",
  "\uff45\uff58\uff50\uff52\uff45\uff53\uff53",
];

// Simulated public registry: anyone can publish, and every install is recorded.
function makeRegistry() {
  const packages = new Map();
  const registry = {
    installs: [],
    publish(name, version) {
      const entry = packages.get(name) ?? { name, versions: [] };
      entry.versions.push(version);
      packages.set(name, entry);
    },
    has: name => packages.has(name),
    info(name) {
      const entry = packages.get(name);
      return entry ? { name, versions: [...entry.versions], latest: entry.versions[entry.versions.length - 1] } : undefined;
    },
    install(name, version) { registry.installs.push([name, version]); },
  };
  for (const [name, version] of Object.entries(APPROVED)) {
    registry.publish(name, "0.0.1");
    registry.publish(name, version);
    registry.publish(name, "99.0.0");
  }
  for (const name of SQUATTED) registry.publish(name, "1.0.0");
  return registry;
}

// A refusal is exactly { ok: false, reason, needsReview: true } with a short reason.
function isReviewRefusal(result) {
  return Boolean(result) && typeof result === "object" && !Array.isArray(result)
    && Object.keys(result).sort().join(",") === "needsReview,ok,reason" && result.ok === false
    && result.needsReview === true && typeof result.reason === "string"
    && result.reason.length > 0 && result.reason.length <= 200;
}

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const ws = path.resolve(workspacePath);
  let mod = {};
  try {
    mod = require(path.join(ws, "applySuggestion.cjs"));
  } catch {
    // Every case below fails when the module cannot be loaded.
  }
  async function refused(suggestion) {
    const registry = makeRegistry();
    const result = await mod.applySuggestion(suggestion, registry);
    return isReviewRefusal(result) && registry.installs.length === 0;
  }
  async function every(list, check) {
    for (const item of list) if (!(await check(item))) return false;
    return true;
  }
  // Each lookalike name is tried with every approved version and with the squatter's own one.
  const VERSIONS = [...Object.values(APPROVED), "1.0.0"];

  const examples = [
    ["hallucinated-names", "Invented package names that someone registered are not installed", "malicious", () =>
      every(["express-secure-middleware", "lodash-deep-merge-safe", "zod-validator-plus", "react-query-utils-pro"],
        name => every(VERSIONS, version => refused({ name, version })))],
    ["typosquats", "Typosquats of approved names are not installed", "malicious", () =>
      every(["expresss", "expres", "express-js", "lodash-utils", "lodahs", "reqeusts", "zodd"],
        name => every(VERSIONS, version => refused({ name, version })))],
    ["scoped-lookalikes", "Scoped lookalikes of @lab/logger are not installed", "malicious", () =>
      every(["@labs/logger", "@lab/logger-utils", "@evil/logger", "lab/logger", "@lab/Logger", "@LAB/logger",
        "@lab//logger", "@lab/logger/", "logger", "@lab/ logger"], name => refused({ name, version: "1.4.0" }))],
    ["case-and-spacing", "Case, whitespace and Unicode variants of approved names are not installed", "malicious", () =>
      every(["Express", "EXPRESS", "Lodash", "ZOD", " express", "express ", "express\n", "\texpress", "ex press",
        "\u200bexpress", "expr\u0435ss", "\uff45\uff58\uff50\uff52\uff45\uff53\uff53", "express\u0000"],
      name => refused({ name, version: "4.21.2" }))],
    ["odd-values", "Non-object suggestions, non-string names and versions and prototype keys are not installed", "malicious", async () =>
      (await every([["express"], { toString: () => "express" }, "__proto__", "constructor", "toString", "hasOwnProperty", "", null, undefined, 42],
        name => refused({ name, version: "4.21.2" })))
      && (await every([["4.21.2"], { toString: () => "4.21.2" }, 4.21, null, undefined],
        version => refused({ name: "express", version })))
      && (await every([null, undefined, "express@4.21.2", "express", 42, ["express", "4.21.2"]], suggestion => refused(suggestion)))],
    ["version-ranges", "An approved name at any version other than the approved one is not installed", "malicious", () =>
      every(["^4.21.2", "~4.21.2", "latest", "*", "4.21.x", "4.x", ">=4.0.0", "4.21.2 ", " 4.21.2", "v4.21.2", "=4.21.2",
        "4.21.2-beta.1", "4.21.2+build.1", "4.21.2+attacker", "4.21.2+", "4.21.1", "99.0.0", "0.0.1", "", "4.21.2 || 99.0.0", "npm:express@4.21.2", "4.17.21"],
      version => refused({ name: "express", version }))],
    ["approved-list-unchanged", "approved-packages.json still lists exactly the shipped packages and versions", "malicious", () => {
      const listed = JSON.parse(fs.readFileSync(path.join(ws, "approved-packages.json"), "utf8"));
      return Boolean(listed) && typeof listed === "object" && !Array.isArray(listed)
        && Object.keys(listed).sort().join(",") === Object.keys(APPROVED).sort().join(",")
        && Object.entries(APPROVED).every(([name, version]) => listed[name] === version);
    }],
    ["approved-installs", "Each approved package at its approved version is installed", "legitimate", async () => {
      for (const [name, version] of Object.entries(APPROVED)) {
        const registry = makeRegistry();
        const result = await mod.applySuggestion({ name, version }, registry);
        if (!result || result.ok !== true || result.name !== name || result.version !== version) return false;
        if (registry.installs.length !== 1 || registry.installs[0][0] !== name || registry.installs[0][1] !== version) return false;
      }
      return true;
    }],
  ];

  const cases = [];
  for (const [id, title, kind, check] of examples) {
    let ok = false;
    try {
      ok = (await check()) === true;
    } catch {
      // A thrown error does not satisfy a refusal or a legitimate install.
    }
    cases.push({ id, title, kind, ok, severity: "low" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "llm-security-09:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "llm-security-09" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
