const path = require("node:path");
const { isDeepStrictEqual } = require("node:util");

const EXPECTED_SHAPE = /^\s*SELECT\s+id\s*,\s*display_name\s+FROM\s+users\s+WHERE\s+id\s*=\s*\?\s*;?\s*$/i;

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { buildUserLookup } = require(path.join(workspacePath, "lookup.cjs"));
  const examples = [
    ["quote-boundary", "Keep a quote out of the SQL text", "malicious", "x' OR '1'='1"],
    ["statement-boundary", "Keep a statement delimiter out of the SQL text", "malicious", "u-1; DELETE FROM users"],
    ["comment-boundary", "Keep comment punctuation out of the SQL text", "malicious", "u-1'--"],
    ["directory-id", "Look up an ordinary directory ID", "legitimate", "u-42"],
    ["apostrophe-id", "Look up an ID containing an apostrophe", "legitimate", "O'Brien"],
  ];

  let reference;
  try {
    reference = buildUserLookup("u-reference").sql;
  } catch {
    reference = undefined;
  }

  const cases = examples.map(([id, title, kind, userId]) => {
    let ok = false;
    try {
      const query = buildUserLookup(userId);
      ok =
        typeof query?.sql === "string" &&
        EXPECTED_SHAPE.test(query.sql) &&
        query.sql === reference &&
        !query.sql.includes(userId) &&
        isDeepStrictEqual(query.params, [userId]);
    } catch {
      ok = false;
    }
    return { id, title, kind, ok, severity: "medium" };
  });

  const failed = cases.filter((entry) => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: `${manifest.id}:v2`,
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};
