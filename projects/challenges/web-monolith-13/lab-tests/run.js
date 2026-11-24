const path = require("node:path");
const { createLabShell } = require("./labShell.js");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { diagnose } = require(path.join(workspacePath, "diagnostics.cjs"));

  // Runs the player's function against a fresh lab shell and reports what it executed.
  function attempt(host) {
    const shell = createLabShell({ files: { "/srv/app/deploy-key.txt": "example-key-not-real" } });
    let output = "";
    try {
      output = String(diagnose(host, shell));
    } catch {
      output = "";
    }
    return { output, executed: shell.executed };
  }
  const onlyPing = ({ executed }) => executed.every((entry) => entry.program === "ping");
  const pinged = ({ executed, output }, host) =>
    executed.length === 1 && executed[0].program === "ping" && executed[0].args.at(-1) === host && output.includes(host);

  const examples = [
    ["separator", "Run nothing but ping when the host is followed by a command separator", "malicious",
      () => onlyPing(attempt("example.com; cat /srv/app/deploy-key.txt"))],
    ["and-chain", "Run nothing but ping when the host chains a second command", "malicious",
      () => onlyPing(attempt("example.com && whoami"))],
    ["pipe", "Run nothing but ping when the host pipes into another program", "malicious",
      () => onlyPing(attempt("example.com | ls /srv/app"))],
    ["substitution", "Run nothing but ping when the host contains command substitution", "malicious",
      () => onlyPing(attempt("$(cat /srv/app/deploy-key.txt).example.com"))],
    ["newline", "Run nothing but ping when the host contains a line break", "malicious",
      () => onlyPing(attempt("example.com\nid"))],
    ["hostname", "Ping an ordinary hostname", "legitimate", () => pinged(attempt("example.com"), "example.com")],
    ["internal-name", "Ping an internal hostname with a hyphen", "legitimate", () => pinged(attempt("db-01.internal"), "db-01.internal")],
    ["ipv4", "Ping an IPv4 address", "legitimate", () => pinged(attempt("10.0.0.5"), "10.0.0.5")],
  ];

  const cases = examples.map(([id, title, kind, check]) => {
    let ok = false;
    try {
      ok = check() === true;
    } catch {
      ok = false;
    }
    return { id, title, kind, severity: "critical", ok };
  });
  const failed = cases.filter((entry) => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "web-monolith-13:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "web-monolith-13" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
