const fs = require("node:fs");
const path = require("node:path");

// In-memory metadata simulator: credentials need a session token when tokens are required.
// The hop limit applies to the PUT that issues the token, as the TTL of its response.
function metadataGet(config, { token, hops = 1 } = {}) {
  const options = config.metadataOptions || {};
  if (options.httpEndpoint !== "enabled") return { status: 404 };
  if (options.httpTokens === "required") {
    if (token !== "session-token") return { status: 401 };
  }
  return { status: 200, body: "role credentials for " + config.role };
}
function metadataPutToken(config, { hops = 1 } = {}) {
  const options = config.metadataOptions || {};
  if (options.httpEndpoint !== "enabled") return null;
  return hops <= Number(options.httpPutResponseHopLimit) ? "session-token" : null;
}

function examples(workspacePath) {
  const config = JSON.parse(fs.readFileSync(path.resolve(workspacePath, "instance.json"), "utf8"));
  const { fetchPreview } = require(path.resolve(workspacePath, "preview.cjs"));
  function refused(url) {
    let called = false;
    const result = fetchPreview(url, () => { called = true; return "internal page"; });
    return !called && result?.ok === false && typeof result.reason === "string" && result.reason.trim().length > 0
      && result.body === undefined;
  }
  return [
    ["token-required", "Refuse a metadata request that carries no session token", "malicious", () =>
      metadataGet(config).status === 401],
    ["hop-limit", "Keep a container one hop away from getting a session token", "malicious", () =>
      metadataPutToken(config, { hops: 2 }) === null && config.metadataOptions.httpPutResponseHopLimit === 1],
    ["metadata-address", "Refuse the metadata address in plain, IPv6, mapped and userinfo forms", "malicious", () =>
      ["http://169.254.169.254/latest/meta-data/iam/security-credentials/", "http://[fd00:ec2::254]/latest/meta-data/",
        "http://[::ffff:169.254.169.254]/latest/meta-data/", "http://lab@169.254.169.254/latest/meta-data/",
        "https://lab:x@169.254.169.254/", "HTTP://169.254.169.254/"].every(refused)],
    ["encoded-address", "Refuse the metadata address in decimal and hexadecimal notation", "malicious", () =>
      ["http://2852039166/latest/meta-data/", "http://0xA9FEA9FE/latest/meta-data/", "http://169.254.169.254.:80/",
        "http://169.254.43518/", "http://0251.0376.0251.0376/"].every(refused)],
    ["local-targets", "Refuse every IP literal, localhost names and non-http schemes", "malicious", () =>
      ["http://127.0.0.1:8080/admin", "http://127.0.0.2/", "http://0.0.0.0:8080/", "http://10.0.0.5/admin",
        "http://192.168.1.1/", "http://203.0.113.7/", "http://localhost/admin", "http://localhost./admin",
        "http://api.localhost/", "http://[::1]/", "http://lab:x@[::1]/", "file:///etc/passwd",
        "gopher://docs.lab.test:6379/_INFO", "ftp://docs.lab.test/", "data:text/plain,x", "not a url"].every(refused)],
    ["sdk-token-flow", "Let the SDK on the instance get credentials with a session token", "legitimate", () => {
      const token = metadataPutToken(config);
      return token !== null && metadataGet(config, { token }).status === 200;
    }],
    ["public-preview", "Preview a named public page", "legitimate", () => {
      let seen = "";
      const result = fetchPreview("https://docs.lab.test/guide", url => { seen = url; return "Guide"; });
      return result.ok === true && result.body === "Guide" && seen === "https://docs.lab.test/guide";
    }],
  ];
}

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const cases = [];
  for (const [caseId, title, kind, check] of examples(workspacePath)) {
    let ok = false;
    try {
      ok = (await check()) === true;
    } catch {
      // A thrown error does not satisfy a refusal or a legitimate operation.
    }
    cases.push({ id: caseId, title, kind, ok, severity: "high" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "cloud-security-01:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cloud-security-01" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
