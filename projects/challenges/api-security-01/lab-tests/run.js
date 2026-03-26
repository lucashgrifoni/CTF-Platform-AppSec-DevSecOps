const path = require("node:path");

function runLabTests({ workspacePath }) {
  const findings = [];
  const modPath = path.join(workspacePath, "lib", "orders.js");
  let mod;
  try {
    // eslint-disable-next-line global-require, import/no-dynamic-require
    mod = require(modPath);
  } catch {
    return {
      ok: false,
      findings: [{ code: "missing-module", message: `Não foi possível carregar ${modPath}.`, severity: "high" }],
    };
  }

  if (typeof mod.getOrderForUser !== "function") {
    return {
      ok: false,
      findings: [{ code: "missing-export", message: "Esperado export getOrderForUser(userId, orderId).", severity: "high" }],
    };
  }

  const u1GetsOwn = mod.getOrderForUser("u-1", "order-1");
  const u1GetsOther = mod.getOrderForUser("u-1", "order-2");

  if (!u1GetsOwn || u1GetsOwn.userId !== "u-1") {
    findings.push({ code: "own-order-failed", message: "Usuário u-1 deveria conseguir obter order-1.", severity: "high" });
  }

  if (u1GetsOther) {
    findings.push({ code: "bola-still-present", message: "Usuário u-1 não deve obter order-2 (BOLA).", severity: "critical" });
  }

  return { ok: findings.length === 0, findings };
}

module.exports = { runLabTests };

