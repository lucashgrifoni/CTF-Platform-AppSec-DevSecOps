const { execFileSync } = require("node:child_process");
const path = require("node:path");

// Hostile inputs run in their own `node` process with a short time limit, so a pattern that
// backtracks for minutes fails the case instead of hanging the lab.
// Generous enough for a slow machine to start node; the original pattern needs ~10 s at 32 letters.
const LIMIT_MS = 2000;
// The input arrives on stdin: a long input would not fit on a command line.
const PROBE = `
const { isValidEmail } = require(process.argv[1]);
let input = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => { input += chunk; });
process.stdin.on("end", () => process.stdout.write(String(isValidEmail(input))));
`;

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const modulePath = path.join(path.resolve(workspacePath), "validateEmail.cjs");
  const { isValidEmail } = require(modulePath);

  // true when the check answers false within the limit
  function rejectsQuickly(input) {
    try {
      const out = execFileSync(process.execPath, ["-e", PROBE, modulePath], {
        input, env: {}, timeout: LIMIT_MS, maxBuffer: 1024, windowsHide: true, stdio: ["pipe", "pipe", "ignore"],
      });
      return out.toString() === "false";
    } catch {
      return false;
    }
  }

  const examples = [
    ["no-at-sign", "Answer quickly for a long local part with no @", "malicious", () =>
      rejectsQuickly(`${"a".repeat(32)}!`)],
    ["dotted-run", "Answer quickly for a long run of dotted words with no domain", "malicious", () =>
      rejectsQuickly(`${"a.".repeat(20)}a${"a".repeat(10)}#`)],
    ["huge-input", "Answer quickly for a very long input", "malicious", () =>
      rejectsQuickly("a".repeat(50000))],
    ["plain", "Accept an ordinary address", "legitimate", () => isValidEmail("ana@example.com") === true],
    ["plus-and-subdomain", "Accept plus-addressing and subdomains", "legitimate", () =>
      isValidEmail("ana.souza+news@mail.example.org") === true && isValidEmail("ops@eu.status.lab.example") === true],
    ["invalid", "Reject addresses that are plainly invalid", "legitimate", () =>
      ["no-at-sign", "a@b", "a@@example.com", "@example.com", "ana@example", "ana smith@example.com"]
        .every((address) => isValidEmail(address) === false)],
  ];

  const cases = examples.map(([id, title, kind, check]) => {
    let ok = false;
    try {
      ok = check() === true;
    } catch {
      ok = false;
    }
    return { id, title, kind, severity: "medium", ok };
  });
  const failed = cases.filter((entry) => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-15:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-15" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
