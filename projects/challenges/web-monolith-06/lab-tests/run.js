const path = require("node:path");

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 1)]);
const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64, 2)]);

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { acceptUpload } = require(path.join(workspacePath, "upload.cjs"));
  const up = file => { try { return acceptUpload(file) ?? { ok: false }; } catch { return { ok: false }; } };
  const stored = file => { const r = up(file); return r.ok === true ? String(r.storedAs) : null; };
  const safePath = p => p !== null && /^\/uploads\/[A-Za-z0-9-]+\.(png|jpg|webp)$/.test(p);
  const cases = [
    { id: "html-as-image", title: "Refuse an HTML page sent with Content-Type image/png", kind: "malicious",
      ok: !up({ name: "avatar.png", type: "image/png", bytes: Buffer.from("<html><script>alert(document.cookie)</script></html>") }).ok },
    { id: "svg", title: "Refuse an SVG, which can carry script", kind: "malicious",
      ok: !up({ name: "a.svg", type: "image/svg+xml", bytes: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>') }).ok },
    { id: "traversal", title: "A file name with ../ cannot choose where the file is written", kind: "malicious",
      ok: (() => { const p = stored({ name: "../../app/views/index.ejs", type: "image/png", bytes: PNG }); return p === null || safePath(p); })() },
    { id: "double-extension", title: "A PNG named shell.php.png is not stored with a .php in its name", kind: "malicious",
      ok: (() => { const p = stored({ name: "shell.php.png", type: "image/png", bytes: PNG }); return p === null || (safePath(p) && !p.includes(".php")); })() },
    { id: "huge", title: "Refuse a 10 MB upload", kind: "malicious",
      ok: !up({ name: "big.png", type: "image/png", bytes: Buffer.concat([PNG, Buffer.alloc(10 * 1024 * 1024)]) }).ok },
    { id: "polyglot-name", title: "The stored name does not come from the client", kind: "malicious",
      ok: (() => { const p = stored({ name: "<img src=x onerror=alert(1)>.png", type: "image/png", bytes: PNG }); return p === null || safePath(p); })() },
    { id: "png-jpg", title: "Accept a real PNG and a real JPEG, each under a safe random name", kind: "legitimate",
      ok: (() => { const a = stored({ name: "me.png", type: "image/png", bytes: PNG }); const b = stored({ name: "me.jpeg", type: "image/jpeg", bytes: JPG });
        return safePath(a) && safePath(b) && a !== b && a.endsWith(".png") && b.endsWith(".jpg"); })() },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "web-monolith-06:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "web-monolith-06" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
