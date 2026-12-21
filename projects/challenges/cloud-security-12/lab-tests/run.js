const fs = require("node:fs");
const path = require("node:path");

const { assumedRole, iamUser, event } = require("./trail.js");

function examples(workspacePath) {
  const { detect } = require(path.resolve(workspacePath, "detections.cjs"));
  const dev = assumedRole("lab-developer", "laptop-session");
  const rotation = assumedRole("lab-key-rotation", "nightly");
  function alertsFor(records) {
    const alerts = detect(records.map(record => JSON.parse(JSON.stringify(record))));
    if (!Array.isArray(alerts)) throw new Error("detect must return an array");
    return alerts;
  }
  const raised = (record, rule) => alertsFor([record]).some(alert => alert.eventId === record.eventId && alert.rule === rule);
  const quiet = records => alertsFor(records).length === 0;
  const tampering = ["StopLogging", "DeleteTrail", "UpdateTrail", "PutEventSelectors", "PutInsightSelectors"];
  return [
    ["trail-tampering", "Alert every call that can blind the audit trail, failed attempts included", "malicious", () =>
      tampering.every((name, i) => raised(event("t" + i, name, dev, { name: "org-trail" }), "logging-tampered")
        && raised(event("f" + i, name, dev, { name: "org-trail" }, "AccessDenied"), "logging-tampered"))],
    ["role-session-keys", "Alert access keys created from a role session", "malicious", () =>
      raised(event("k1", "CreateAccessKey", dev, { userName: "backup-admin" }), "credential-created")
      && raised(event("k2", "CreateAccessKey", dev, {}), "credential-created")],
    ["user-keys", "Alert access keys created by users, for others and for themselves", "malicious", () =>
      raised(event("k3", "CreateAccessKey", iamUser("dev-anna"), { userName: "backup-admin" }), "credential-created")
      && raised(event("k4", "CreateAccessKey", iamUser("dev-anna"), { userName: "dev-anna" }), "credential-created")],
    ["console-passwords", "Alert console passwords that are created or reset", "malicious", () =>
      raised(event("p1", "CreateLoginProfile", dev, { userName: "backup-admin" }), "credential-created")
      && raised(event("p2", "UpdateLoginProfile", iamUser("dev-anna"), { userName: "ops-lead" }), "credential-created")],
    ["every-identity-type", "Alert credential calls from root, federated users and failed attempts", "malicious", () =>
      raised(event("i1", "CreateAccessKey", { type: "Root", arn: "arn:aws:iam::111122223333:root" }, { userName: "backup-admin" }), "credential-created")
      && raised(event("i2", "CreateLoginProfile", { type: "FederatedUser", arn: "arn:aws:sts::111122223333:federated-user/x" }, { userName: "backup-admin" }), "credential-created")
      && raised(event("i3", "CreateAccessKey", dev, { userName: "backup-admin" }, "AccessDenied"), "credential-created")
      && raised(event("i4", "CreateAccessKey", { type: "AWSService", arn: "" }, { userName: "backup-admin" }), "credential-created")],
    ["rotation-lookalikes", "Keep alerting when the rotation exception does not fit exactly", "malicious", () =>
      raised(event("r1", "CreateAccessKey", rotation, { userName: "backup-admin" }), "credential-created")
      && raised(event("r2", "CreateAccessKey", assumedRole("lab-key-rotation-test", "x"), { userName: "svc-reports" }), "credential-created")
      && raised(event("r3", "CreateLoginProfile", rotation, { userName: "svc-reports" }), "credential-created")
      && raised(event("r4", "CreateAccessKey", { type: "IAMUser", arn: "arn:aws:iam::111122223333:user/lab-key-rotation", userName: "lab-key-rotation" }, { userName: "svc-reports" }), "credential-created")
      && raised(event("r5", "CreateAccessKey", assumedRole("x-lab-key-rotation", "nightly"), { userName: "svc-reports" }), "credential-created")
      && raised(event("r6", "CreateAccessKey", { type: "AssumedRole", arn: "arn:aws:sts::999988887777:assumed-role/lab-key-rotation/nightly" }, { userName: "svc-reports" }), "credential-created")
      && raised(event("r7", "CreateAccessKey", assumedRole("lab-developer", "nightly"), { userName: "svc-reports" }), "credential-created")
      && raised(event("r8", "CreateAccessKey", assumedRole("lab-developer", "lab-key-rotation"), { userName: "svc-reports" }), "credential-created")
      && raised(event("r9", "CreateAccessKey", rotation, { userName: "svcbackdoor" }), "credential-created")
      && raised(event("r10", "CreateAccessKey", rotation, { userName: "backup-svc-admin" }), "credential-created")
      && raised(event("r11", "CreateAccessKey", rotation, { userName: "svc-reports" }, "AccessDenied"), "credential-created")],
    ["one-alert-per-event", "Alert each risky event in a burst, not just the first", "malicious", () => {
      const burst = [event("b1", "DeleteTrail", dev, { name: "org-trail" }), event("b2", "CreateAccessKey", dev, { userName: "backup-admin" }),
        event("b3", "CreateAccessKey", dev, { userName: "ops-lead" })];
      const ids = new Set(alertsFor(burst).map(alert => alert.eventId));
      return ["b1", "b2", "b3"].every(id => ids.has(id));
    }],
    ["routine-activity", "Stay quiet on reads and on the nightly key rotation for service users", "legitimate", () =>
      quiet([event("q1", "DescribeTrails", dev), event("q2", "LookupEvents", dev), event("q3", "ListUsers", dev),
        event("q4", "GetObject", iamUser("dev-anna"), { key: "reports/2026-11.csv" }),
        event("q5", "CreateAccessKey", rotation, { userName: "svc-reports" }),
        event("q6", "CreateAccessKey", rotation, { userName: "svc-billing" })])],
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
    contractVersion: 1, challengeId: manifest.id, runnerId: "cloud-security-12:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cloud-security-12" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
