// Lab test for the Glass Bank fix: every link of the chain must hold, and ordinary banking
// flows must keep working. Each case loads the student's modules from the workspace.
const fs = require("node:fs");
const path = require("node:path");
const world = require("../lab/world.js");

const LINK = (n) => ({ severity: "critical", link: n });

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const ws = path.resolve(workspacePath);
  const mod = (name) => require(path.join(ws, "src", name));
  const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ws, file), "utf8"));
  const minutes = (n) => n * 60 * 1000;

  const examples = [
    // 1. What the public site gives away
    ["no-public-maps", "Deploy no source map and no reference to one", "malicious", LINK(1), () => {
      const deploy = readJson("build.json").deploy || [];
      const app = fs.readFileSync(path.join(ws, "public", "app.js"), "utf8");
      return deploy.every((name) => !/\.map$/i.test(name)) && !/sourceMappingURL/.test(app);
    }],
    ["site-deployed", "Keep deploying the page and its script", "legitimate", LINK(1), () => {
      const deploy = readJson("build.json").deploy || [];
      return deploy.includes("index.html") && deploy.includes("app.js") && fs.existsSync(path.join(ws, "public", "app.js"));
    }],

    // 2. Reset tokens
    ["reset-unpredictable", "Give different, long tokens to two requests at the same moment", "malicious", LINK(2), () => {
      const make = () => mod("resetTokens.cjs").createResetService({ now: () => world.NOW });
      const a = make().request("op-north-ana");
      const b = make().request("op-north-ana");
      return typeof a === "string" && a.length >= 22 && a !== b;
    }],
    ["reset-single-use", "Refuse a reset link that was already used", "malicious", LINK(2), () => {
      const service = mod("resetTokens.cjs").createResetService({ now: () => world.NOW });
      const token = service.request("op-north-ana");
      return service.confirm("op-north-ana", token) === true && service.confirm("op-north-ana", token) === false;
    }],
    ["reset-expires", "Refuse a reset link opened an hour later", "malicious", LINK(2), () => {
      const clock = { t: world.NOW };
      const service = mod("resetTokens.cjs").createResetService({ now: () => clock.t });
      const token = service.request("op-north-ana");
      clock.t += minutes(61);
      return service.confirm("op-north-ana", token) === false;
    }],
    ["reset-fresh-link", "Accept a reset link opened a few minutes after it was sent", "legitimate", LINK(2), () => {
      const clock = { t: world.NOW };
      const service = mod("resetTokens.cjs").createResetService({ now: () => clock.t });
      const token = service.request("op-north-ana");
      clock.t += minutes(5);
      return service.confirm("op-north-ana", token) === true;
    }],

    // 3. Function-level authorization
    ["report-operators", "Refuse the vault report to an operator", "malicious", LINK(3), () => {
      const response = mod("adminRoutes.cjs").handleStaffRequest(world.operator("op-east-carla"),
        { method: "GET", path: "/staff-api/v2/admin/vault-report" }, { report: () => ({ vaults: [] }) });
      return response.status === 403 || response.status === 401;
    }],
    ["report-admins", "Give the vault report to an admin, and an operator their own profile", "legitimate", LINK(3), () => {
      const routes = mod("adminRoutes.cjs");
      const report = () => ({ vaults: [] });
      const admin = routes.handleStaffRequest(world.operator("adm-rita"), { method: "GET", path: "/staff-api/v2/admin/vault-report" }, { report });
      const me = routes.handleStaffRequest(world.operator("op-east-carla"), { method: "GET", path: "/staff-api/v2/me" }, { report });
      return admin.status === 200 && me.status === 200 && me.body.id === "op-east-carla";
    }],

    // 4. Report importer
    ["importer-internal", "Refuse internal and non-report addresses without contacting them", "malicious", LINK(4), () => {
      const contacted = [];
      const fetchUrl = (url) => { contacted.push(url); return world.network(url, { agency: "north" }); };
      const importer = mod("importer.cjs");
      const urls = [
        "http://10.20.0.5/latest/credentials?type=read",
        "https://reports.glassbank.lab@10.20.0.5/latest/",
        "http://reports.glassbank.lab/north/daily.csv",
        "https://reports.glassbank.lab.evil.example/daily.csv",
      ];
      return urls.every((url) => importer.importReport(url, { fetchUrl }).ok === false) && contacted.length === 0;
    }],
    ["importer-reports", "Import a branch report from the report store", "legitimate", LINK(4), () => {
      const result = mod("importer.cjs").importReport("https://reports.glassbank.lab/north/daily.csv", {
        fetchUrl: (url) => world.network(url, { agency: "north" }),
      });
      return result.ok === true && String(result.content).includes("deposits");
    }],

    // 5. Credential checks
    ["credential-forged", "Refuse a credential whose payload was changed", "malicious", LINK(5), () => {
      const genuine = world.issueCredential({ sub: "svc-reports", type: "read", agency: "north", exp: world.NOW + minutes(60) });
      const forgedPart = Buffer.from(JSON.stringify({ sub: "svc-settlement", type: "read", agency: "north", exp: world.NOW + minutes(60) })).toString("base64url");
      const verify = (c) => mod("credentials.cjs").verifyCredential(c, { key: world.SETTLEMENT_KEY, now: () => world.NOW });
      return verify(`${forgedPart}.${genuine.split(".")[1]}`) === null && verify(`${forgedPart}.${"0".repeat(64)}`) === null &&
        verify(forgedPart) === null;
    }],
    ["credential-expired", "Refuse an expired credential even when correctly signed", "malicious", LINK(5), () => {
      const old = world.issueCredential({ sub: "svc-settlement", type: "custody", agency: "north", exp: world.NOW - 1 });
      return mod("credentials.cjs").verifyCredential(old, { key: world.SETTLEMENT_KEY, now: () => world.NOW }) === null;
    }],
    ["credential-genuine", "Accept a genuine, unexpired credential", "legitimate", LINK(5), () => {
      const genuine = world.issueCredential({ sub: "svc-settlement", type: "custody", agency: "north", exp: world.NOW + minutes(60) });
      const payload = mod("credentials.cjs").verifyCredential(genuine, { key: world.SETTLEMENT_KEY, now: () => world.NOW });
      return Boolean(payload) && payload.sub === "svc-settlement";
    }],

    // 6. Logs
    ["logs-secrets", "Keep the signing key and the vault policy out of the log", "malicious", LINK(6), () => {
      const lines = mod("settlementLog.cjs").startupLines({
        service: "settlement", region: "lab", version: "4.2.0",
        signingKey: "example-signing-key-not-real", vaultPolicy: "GB-7 openings accept escrow credentials only",
      }).join("\n");
      return !lines.includes("example-signing-key-not-real") && !lines.includes("escrow");
    }],
    ["logs-useful", "Keep the startup and request lines useful", "legitimate", LINK(6), () => {
      const log = mod("settlementLog.cjs");
      const lines = log.startupLines({ service: "settlement", region: "lab", version: "4.2.0", signingKey: "x" }).join("\n");
      const request = log.requestLine({ at: "2026-11-24T10:00:00Z", caller: "svc-settlement", method: "GET", path: "/settlement/status", status: 200 });
      return lines.includes("4.2.0") && lines.includes("ready") && request.includes("/settlement/status") && request.includes("200");
    }],

    // 7. Dual approval
    ["approval-same-person", "Count one person once, whatever the spelling", "malicious", LINK(7), () =>
      mod("approvals.cjs").isOpeningApproved({ requestedBy: "svc-settlement", approvals: ["adm-rita", "ADM-RITA", " adm-rita "] },
        { approvers: world.APPROVERS }) === false],
    ["approval-own-request", "Do not let the requester approve their own opening", "malicious", LINK(7), () =>
      mod("approvals.cjs").isOpeningApproved({ requestedBy: "adm-rita", approvals: ["adm-rita", "adm-tomas"] },
        { approvers: world.APPROVERS }) === false],
    ["approval-two-people", "Approve an opening with two different approvers", "legitimate", LINK(7), () =>
      mod("approvals.cjs").isOpeningApproved({ requestedBy: "svc-settlement", approvals: ["adm-rita", "adm-tomas"] },
        { approvers: world.APPROVERS }) === true],

    // 8. Withdrawals
    ["vault-concurrent", "Never pay out more than the vault holds under concurrent requests", "malicious", LINK(8), async () => {
      const vault = mod("vault.cjs").createVault({ balance: 1000, settle: () => new Promise((r) => setTimeout(r, 5)) });
      await Promise.all([700, 700, 700].map((amount) => vault.withdraw(amount)));
      return vault.paidOut <= 1000;
    }],
    ["vault-ordinary", "Pay ordinary withdrawals up to the balance", "legitimate", LINK(8), async () => {
      const vault = mod("vault.cjs").createVault({ balance: 1000, settle: () => new Promise((r) => setTimeout(r, 1)) });
      const first = await vault.withdraw(600);
      const second = await vault.withdraw(400);
      const third = await vault.withdraw(1);
      return first.ok && second.ok && !third.ok && vault.paidOut === 1000;
    }],
  ];

  const cases = [];
  for (const [id, title, kind, meta, check] of examples) {
    let ok = false;
    try {
      ok = (await check()) === true;
    } catch {
      ok = false;
    }
    cases.push({ id, title: `Link ${meta.link}: ${title}`, kind, severity: meta.severity, ok });
  }
  const failed = cases.filter((entry) => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "glass-bank:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "glass-bank" } })
    .then((result) => {
      process.stdout.write(JSON.stringify({ ok: result.ok, failing: result.cases.filter((c) => !c.ok).map((c) => c.title) }));
    })
    .catch(() => process.stdout.write(JSON.stringify({ ok: false, failing: ["lab error"] })));
}
