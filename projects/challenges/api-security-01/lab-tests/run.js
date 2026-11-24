const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { getOrderForUser } = require(path.join(workspacePath, "lib", "orders.js"));
  const examples = [
    ["first-nonowner", "Deny the first user's request for the second order", "malicious", "u-1", "order-2"],
    ["second-nonowner", "Deny the second user's request for the first order", "malicious", "u-2", "order-1"],
    ["unknown-user", "Deny a user who owns neither order", "malicious", "u-3", "order-1"],
    ["first-owner", "Return the first owner's order", "legitimate", "u-1", "order-1"],
    ["second-owner", "Return the second owner's order", "legitimate", "u-2", "order-2"],
  ];
  const cases = examples.map(([id, title, kind, userId, orderId]) => {
    const order = getOrderForUser(userId, orderId);
    const ok = kind === "malicious" ? order === null : order?.orderId === orderId && order.userId === userId;
    return { id, title, kind, ok, severity: "high" };
  });
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-01:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

