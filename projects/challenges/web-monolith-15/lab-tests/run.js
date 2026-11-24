const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { shippingEmail } = require(path.join(workspacePath, "notify.cjs"));
  const config = {
    shopName: "Lab Outdoor Supply",
    mailer: { host: "smtp.internal.lab", user: "notifications", apiKey: "example-mail-key-not-real" },
  };
  const email = (displayName) =>
    String(shippingEmail({ displayName, order: { id: "A-1042", internalNote: "refund approved" } }, config));
  const firstLine = (text) => text.split("\n")[0];

  const examples = [
    ["config-secret", "Do not render configuration secrets named in the display name", "malicious", () =>
      !email("{{ settings.mailer.apiKey }}").includes("example-mail-key-not-real")],
    ["config-host", "Do not render internal configuration named in the display name", "malicious", () =>
      !email("Ana {{settings.mailer.host}}").includes("smtp.internal.lab")],
    ["order-note", "Do not render order fields the email does not show", "malicious", () =>
      !email("{{ order.internalNote }}").includes("refund approved")],
    ["no-reevaluation", "Show a placeholder in the name exactly as typed", "malicious", () =>
      firstLine(email("{{ settings.shopName }}")) === "Hello {{ settings.shopName }},"],
    ["plain-name", "Greet an ordinary customer and show the order and shop", "legitimate", () => {
      const text = email("Ana Souza");
      return firstLine(text) === "Hello Ana Souza," && text.includes("A-1042") && text.includes("Lab Outdoor Supply");
    }],
    ["braces-name", "Keep braces that are part of a name", "legitimate", () =>
      firstLine(email("Team {Blue}")) === "Hello Team {Blue},"],
    ["accented-name", "Keep accented names readable", "legitimate", () =>
      firstLine(email("José Ñúñez")) === "Hello José Ñúñez,"],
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
    runnerId: "web-monolith-15:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "web-monolith-15" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
