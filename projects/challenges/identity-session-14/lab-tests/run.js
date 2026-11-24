const path = require("node:path");

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const crypto = require("node:crypto");
  const nativeCompare = crypto.timingSafeEqual;
  const calls = [];
  crypto.timingSafeEqual = function compare(a, b) {
    calls.push([Buffer.from(a), Buffer.from(b)]);
    return nativeCompare(a, b);
  };
  try {
    delete require.cache[require.resolve(path.join(workspacePath, "apiKeys.cjs"))];
    const { checkKey } = require(path.join(workspacePath, "apiKeys.cjs"));
    const key = "classroom-sample";
    // Every check must end in exactly one timing-safe comparison of two equal-length buffers,
    // whose length does not change with the guess. Any fixed-length construction qualifies
    // (a hash, an HMAC, ...); the lab does not prescribe one.
    function compared(supplied) {
      calls.length = 0;
      const result = checkKey(key, supplied);
      if (calls.length !== 1) return null;
      const [a, b] = calls[0];
      return a.length === b.length && a.length > 0 ? { result, length: a.length } : null;
    }
    function check(supplied, expectedResult) {
      const reference = compared(key);
      const run = compared(supplied);
      return Boolean(reference && run) && run.result === expectedResult && run.length === reference.length;
    }
    const examples = [
      ["first-difference", "Compare both digests for a mismatch at the start", "malicious", () => check("C" + key.slice(1), false)],
      ["last-difference", "Compare both digests for a mismatch at the end", "malicious", () => check(key.slice(0, -1) + "z", false)],
      ["short-key", "Handle a shorter candidate through the same comparison", "malicious", () => check("short", false)],
      ["long-key", "Handle a longer candidate through the same comparison", "malicious", () => check(key + "-extra", false)],
      ["correct-key", "Accept the correct key using its full digest", "legitimate", () => check(key, true)],
      ["utf8-key", "Preserve the exact UTF-8 key", "legitimate", () => checkKey("cl\u00e9-1", "cl\u00e9-1") === true],
    ];

    const cases = [];
    for (const [id, title, kind, check] of examples) {
      let ok = false;
      try {
        ok = (await check()) === true;
      } catch {
        // A thrown error does not satisfy a refusal or a legitimate operation.
      }
      cases.push({ id, title, kind, ok, severity: "medium" });
    }
    const failed = cases.filter(entry => !entry.ok).length;
    return {
      contractVersion: 1, challengeId: manifest.id, runnerId: "identity-session-14:v1",
      executedAt: new Date().toISOString(), cases, ok: failed === 0,
      summary: { total: cases.length, failed },
    };
  } finally {
    crypto.timingSafeEqual = nativeCompare;
  }
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-14" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
