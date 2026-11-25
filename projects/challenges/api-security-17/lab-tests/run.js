const path = require("node:path");

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const crypto = require("node:crypto");
  const nativeCompare = crypto.timingSafeEqual;
  const comparisons = [];
  crypto.timingSafeEqual = function compare(a, b) {
    comparisons.push([Buffer.from(a), Buffer.from(b)]);
    return nativeCompare(a, b);
  };
  try {
    delete require.cache[require.resolve(path.join(workspacePath, "webhook.cjs"))];
    const { createReceiver } = require(path.join(workspacePath, "webhook.cjs"));
    const now = 1700000000;
    const secret = "CLASSROOM-ONLY-PLACEHOLDER";
    const fresh = () => createReceiver({ secret, now: () => now });
    function delivery(body, timestamp = String(now)) {
      const rawBody = Buffer.from(body, "utf8");
      const signature = crypto.createHmac("sha256", secret).update(timestamp + ".").update(rawBody).digest("hex");
      return { rawBody, timestamp, signature };
    }
    const event = delivery('{"id":"pay-1"}');
    const examples = [
      ["wrong-mac", "Refuse a well-formed but incorrect signature", "malicious", () =>
        fresh()({ ...event, signature: "00".repeat(32) }) === false],
      ["invalid-hex", "Refuse trailing characters on a valid signature", "malicious", () =>
        fresh()({ ...event, signature: event.signature + "zz" }) === false],
      ["altered-body", "Authenticate the bytes received", "malicious", () =>
        fresh()({ ...event, rawBody: Buffer.from('{"id": "pay-1"}') }) === false],
      ["timestamp-bound", "Bind the timestamp to the body signature", "malicious", () =>
        fresh()({ ...event, timestamp: String(now + 1) }) === false],
      ["stale", "Refuse a signed delivery 301 seconds old", "malicious", () =>
        fresh()(delivery('{"id":"old"}', String(now - 301))) === false],
      ["future", "Refuse a timestamp 301 seconds ahead", "malicious", () =>
        fresh()(delivery('{"id":"future"}', String(now + 301))) === false],
      ["replayed-id", "Process each event ID only once per receiver", "malicious", () => {
        const receive = fresh();
        return receive(event) === true && receive(delivery('{"id":"pay-1","attempt":2}', String(now + 1))) === false;
      }],
      ["native-compare", "Compare the two MACs with the native timing-safe primitive", "malicious", () => {
        comparisons.length = 0;
        const wrong = Buffer.alloc(32);
        const expected = Buffer.from(event.signature, "hex");
        const refused = fresh()({ ...event, signature: wrong.toString("hex") }) === false;
        return refused && comparisons.some(([a, b]) =>
          (a.equals(expected) && b.equals(wrong)) || (b.equals(expected) && a.equals(wrong)));
      }],
      ["fresh-event", "Accept an authentic event after an invalid delivery with its ID", "legitimate", () => {
        const receive = fresh();
        return receive({ ...event, signature: "" }) === false && receive(event) === true;
      }],
      ["unicode-bytes", "Accept the provider's exact UTF-8 body, including whitespace", "legitimate", () =>
        fresh()(delivery('{ "id": "pay-2", "note": "caf\u00e9 \u2615" }\n')) === true],
      ["window-boundaries", "Accept distinct events at both inclusive window boundaries", "legitimate", () => {
        const receive = fresh();
        return receive(delivery('{"id":"a"}', String(now - 300))) === true
          && receive(delivery('{"id":"b"}', String(now + 300))) === true;
      }],
    ];

    const cases = [];
    for (const [id, title, kind, check] of examples) {
      let ok = false;
      try {
        ok = (await check()) === true;
      } catch {
        // A thrown error does not satisfy a refusal or a legitimate operation.
      }
      cases.push({ id, title, kind, ok, severity: "high" });
    }
    const failed = cases.filter(entry => !entry.ok).length;
    return {
      contractVersion: 1, challengeId: manifest.id, runnerId: "api-security-17:v1",
      executedAt: new Date().toISOString(), cases, ok: failed === 0,
      summary: { total: cases.length, failed },
    };
  } finally {
    crypto.timingSafeEqual = nativeCompare;
  }
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-17" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
