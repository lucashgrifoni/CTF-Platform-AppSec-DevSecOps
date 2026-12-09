const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const modulePath = path.join(workspacePath, "preferences.cjs");
  const load = json => { try { delete require.cache[require.resolve(modulePath)]; return require(modulePath).loadPreferences(json); } catch { return { failed: true }; } };
  const clean = () => { delete Object.prototype.isAdmin; delete Object.prototype.polluted; };
  const cases = [];
  const add = (id, title, kind, ok) => cases.push({ id, title, kind, ok, severity: "critical" });
  clean();
  load('{"__proto__": {"isAdmin": true, "polluted": "yes"}}');
  add("proto-pollution", "__proto__ in the input does not change every object in the process", "malicious", ({}).isAdmin === undefined && ({}).polluted === undefined);
  clean();
  load('{"constructor": {"prototype": {"polluted": "yes"}}}');
  add("constructor-pollution", "constructor.prototype in the input does not pollute objects", "malicious", ({}).polluted === undefined);
  clean();
  add("is-admin", "isAdmin cannot be set from the browser", "malicious", load('{"isAdmin": true}').isAdmin !== true && load('{"isAdmin": "true"}').isAdmin !== true);
  add("type-confusion", "Wrong types fall back to safe defaults", "malicious",
    (() => { const p = load('{"pageSize": "1000000", "notifications": {"email": "false"}, "theme": {"toString": 1}}');
      return p.pageSize === 20 && p.notifications?.email === true && p.theme === "light"; })());
  add("page-size-range", "pageSize outside 10..100 falls back to the default", "malicious", load('{"pageSize": 1000000}').pageSize === 20 && load('{"pageSize": -5}').pageSize === 20);
  add("valid", "Valid preferences are applied", "legitimate",
    (() => { const p = load('{"theme": "dark", "pageSize": 50, "notifications": {"sms": true}}'); return p.theme === "dark" && p.pageSize === 50 && p.notifications?.sms === true && p.notifications?.email === true && p.isAdmin === false; })());
  add("garbage", "Malformed JSON gives the defaults instead of crashing", "legitimate",
    (() => { const p = load("{not json"); return p.theme === "light" && p.pageSize === 20; })());
  clean();
  return (() => {
    const failed = cases.filter(entry => !entry.ok).length;
    return { contractVersion: 1, executedAt: new Date().toISOString(), challengeId: manifest.id, runnerId: "web-monolith-09:v1", ok: failed === 0, cases, summary: { total: cases.length, failed } };
  })();
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "web-monolith-09" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
