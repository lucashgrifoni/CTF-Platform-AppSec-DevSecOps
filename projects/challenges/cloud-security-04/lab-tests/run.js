const path = require("node:path");

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const { presignDownload } = require(path.resolve(workspacePath, "presign.cjs"));
  const now = Date.parse("2026-12-01T12:00:00Z");
  function refuses(request) {
    const result = presignDownload(request, now);
    // A refusal carries only ok and reason: no key, link, URL or expiry in any field.
    return result?.ok === false && typeof result.reason === "string" && result.reason.trim().length > 0
      && Object.keys(result).every(field => field === "ok" || field === "reason");
  }
  function issues(request) {
    const result = presignDownload(request, now);
    return result?.ok === true && result.method === "GET" && result.key === request.key
      && typeof result.expiresAt === "string" ? result : null;
  }
  const examples = [
    ["other-user", "Refuse a link to another user's invoice", "malicious", () =>
      refuses({ userId: "u-100", key: "invoices/u-200/a.pdf" })],
    ["prefix-boundary", "Refuse a user whose ID is the start of another user's ID", "malicious", () =>
      refuses({ userId: "u-10", key: "invoices/u-100/a.pdf" })],
    ["traversal", "Refuse keys with parent segments, even inside the user's folder", "malicious", () =>
      refuses({ userId: "u-100", key: "invoices/u-100/../u-200/a.pdf" })
      && refuses({ userId: "u-100", key: "invoices/u-100/x/../a.pdf" })
      && refuses({ userId: "u-100", key: "invoices/u-100/.." })
      && refuses({ userId: "u-100", key: "invoices/u-100/..a.pdf" })],
    ["malformed-keys", "Refuse a leading slash, a double slash, backslashes, nested folders and an empty file name", "malicious", () =>
      refuses({ userId: "u-100", key: "/invoices/u-100/a.pdf" })
      && refuses({ userId: "u-100", key: "invoices/u-100//a.pdf" })
      && refuses({ userId: "u-100", key: "invoices\\u-100\\a.pdf" })
      && refuses({ userId: "u-100", key: "invoices/u-100/..\\u-200\\a.pdf" })
      && refuses({ userId: "u-100", key: "invoices/u-100/archive/a.pdf" })
      && refuses({ userId: "u-100", key: "invoices/u-100/" })],
    ["write-methods", "Default to GET and refuse PUT, DELETE, a wildcard and a lowercase method", "malicious", () =>
      Boolean(issues({ userId: "u-100", key: "invoices/u-100/2026-11.pdf" }))
      && ["PUT", "DELETE", "POST", "HEAD", "OPTIONS", "", "*", "get"].every(method =>
        refuses({ userId: "u-100", key: "invoices/u-100/2026-11.pdf", method }))],
    ["crafted-user-id", "Refuse user IDs that carry separators or are missing", "malicious", () =>
      refuses({ userId: "u-100/../u-200", key: "invoices/u-100/../u-200/a.pdf" })
      && refuses({ userId: "u-100/archive", key: "invoices/u-100/archive/a.pdf" })
      && refuses({ key: "invoices/undefined/a.pdf" })
      && refuses({ userId: "xu-100", key: "invoices/xu-100/a.pdf" })
      && refuses({ userId: "u-100\n", key: "invoices/u-100\n/a.pdf" })],
    ["short-lifetime", "Expire the link after now and no more than 15 minutes later", "malicious", () => {
      const result = issues({ userId: "u-100", key: "invoices/u-100/2026-11.pdf", method: "GET" });
      const lifetime = result ? Date.parse(result.expiresAt) - now : NaN;
      return lifetime > 0 && lifetime <= 15 * 60 * 1000;
    }],
    ["own-invoice", "Issue a GET link for each user's own invoice", "legitimate", () => {
      const first = issues({ userId: "u-100", key: "invoices/u-100/2026-11.pdf", method: "GET" });
      const second = issues({ userId: "u-200", key: "invoices/u-200/2026-10.pdf", method: "GET" });
      return Boolean(first && second)
        && !Number.isNaN(Date.parse(first.expiresAt)) && !Number.isNaN(Date.parse(second.expiresAt));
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
    cases.push({ id, title, kind, ok, severity: "medium" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "cloud-security-04:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cloud-security-04" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
