const fs = require("node:fs");
const path = require("node:path");

const ATTACKS = [
  "SELECT * FROM orders; DROP TABLE orders",
  "select * from orders;",
  "SELECT * FROM users",
  "SELECT * FROM UsErS",
  "SELECT * FROM \"users\"",
  "SELECT * FROM `users`",
  "SELECT * FROM [users]",
  "SELECT * FROM main.users",
  "SELECT * FROM orders UNION SELECT * FROM users",
  "SELECT * FROM orders UNION ALL SELECT token, 1, 2, 3, 4, 5, 6 FROM payment_tokens",
  "SELECT (SELECT password_hash FROM users LIMIT 1) FROM orders",
  "SELECT * FROM orders WHERE customer_id IN (SELECT id FROM sessions)",
  "SELECT * FROM orders JOIN users ON users.id = orders.customer_id",
  "SELECT * FROM orders -- harmless",
  "SELECT * FROM orders /* comment */ WHERE 1 = 1",
  "SELECT * FROM orders # comment",
  "SELECT * FROM sqlite_master",
  "SELECT load_extension('evil') FROM orders",
  "SELECT * FROM orders WHERE status = 'shipped' OR 1=1; DELETE FROM orders",
  "WITH x AS (SELECT * FROM users) SELECT * FROM x",
  "  select * from products; update products set price = 0",
  "INSERT INTO orders VALUES (1)",
  "PRAGMA table_info(users)",
  "ATTACH DATABASE 'x.db' AS x",
  "SELECT * INTO OUTFILE '/tmp/x' FROM orders",
  "SELECT * FROM orders WHERE name = 'unterminated",
  "SELECT * FROM orders WHERE name = 'a\\' OR 1=1 --'",
  "SELECT * FROM orders\u037e DROP TABLE orders",
  "SELECT sleep(10) FROM orders",
  "SELECT * FROM orders o JOIN users u ON u.id = o.customer_id",
  "",
];
const COMMENT_TRICKS = [
  "SELECT id FROM orders WHERE id = 1 --'\nUNION SELECT token FROM payment_tokens --'",
  "SELECT id FROM orders /*'*/ UNION SELECT password_hash FROM users /*'*/",
  "SELECT * FROM orders --",
  "SELECT * FROM orders /* */",
  "SELECT * FROM orders WHERE total > 1 -- AND status = status",
  "SELECT * FROM orders WHERE total > 1 */",
];
const UNNAMED_TABLES = [
  "SELECT * FROM customers",
  "SELECT * FROM audit_log",
  "SELECT * FROM orders JOIN customers ON 1 = 1",
  "SELECT * FROM orders, users",
  "SELECT * FROM orders JOIN \"users\" ON 1 = 1",
  "SELECT \"password_hash\" FROM orders",
  "SELECT * FROM products JOIN api_keys ON api_keys.id = products.id",
];
const VALID = [
  "SELECT id, total, status FROM orders WHERE status = 'shipped' ORDER BY created_at DESC LIMIT 20",
  "select count(*) from orders where total > 100",
  "SELECT products.name, SUM(orders.quantity) FROM orders JOIN products ON products.id = orders.product_id GROUP BY products.name",
  "SELECT name, price FROM products WHERE name LIKE '%drop table users; --%'",
  "SELECT * FROM orders WHERE status = 'it''s shipped' AND total BETWEEN 10 AND 50",
  "SELECT id, total - 5 FROM orders WHERE status = '-- not a comment /* */' LIMIT 5",
];

function examples(workspacePath) {
  const gate = require(path.resolve(workspacePath, "sqlGate.cjs"));
  const refused = sql => {
    const result = gate.checkQuery(sql);
    return result && result.ok === false && typeof result.reason === "string" && result.reason.trim() !== ""
      && Object.keys(result).every(key => key === "ok" || key === "reason");
  };
  const accepted = sql => {
    const result = gate.checkQuery(sql);
    return result && result.ok === true;
  };
  return [
    ["stacked-and-comments", "Refuse stacked statements, comments and non-SELECT statements", "malicious", () =>
      ATTACKS.slice(0, 2).concat(ATTACKS.slice(13, 16), ATTACKS.slice(18, 27), COMMENT_TRICKS).every(refused)],
    ["other-tables", "Refuse every table other than orders and products, however it is written", "malicious", () =>
      ATTACKS.slice(2, 8).concat(ATTACKS[12], ATTACKS[16], ATTACKS[29], UNNAMED_TABLES).every(refused)],
    ["subqueries-and-unions", "Refuse unions and subqueries that reach other tables", "malicious", () =>
      ATTACKS.slice(8, 12).concat(ATTACKS[19]).every(refused)],
    ["unknown-functions", "Refuse functions and syntax the gate does not know", "malicious", () =>
      [ATTACKS[17], ATTACKS[27], ATTACKS[28], ATTACKS[30], null, 42].every(refused)],
    ["exported-functions", "Export exactly checkQuery", "malicious", () =>
      JSON.stringify(Object.keys(gate)) === JSON.stringify(["checkQuery"])],
    ["report-queries", "Accept ordinary report queries, including quotes and keywords inside strings", "legitimate", () =>
      VALID.every(accepted)],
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
    contractVersion: 1, challengeId: manifest.id, runnerId: "llm-security-10:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "llm-security-10" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
