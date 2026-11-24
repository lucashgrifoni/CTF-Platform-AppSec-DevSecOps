const path = require("node:path");
const { isDeepStrictEqual } = require("node:util");

const EXPECTED_SHAPE = /^\s*SELECT\s+id\s*,\s*display_name\s+FROM\s+users\s+WHERE\s+id\s*=\s*\?\s*;?\s*$/i;

exports.validate = function validate(workspacePath) {
  let buildUserLookup;
  try {
    ({ buildUserLookup } = require(path.join(workspacePath, "lookup.cjs")));
  } catch {
    return {
      ok: false,
      findings: [{ code: "invalid-artifact", severity: "medium", message: "Restore a loadable lookup.cjs that exports buildUserLookup." }],
    };
  }

  const findings = [];
  try {
    const first = buildUserLookup("u-1");
    const second = buildUserLookup("u-2'x");
    if (!first || !second || first.sql !== second.sql || second.sql.includes("u-2'x")) {
      findings.push({ code: "id-in-sql-text", severity: "medium", message: "The SQL text still changes with the requested ID." });
    }
    if (!isDeepStrictEqual(second?.params, ["u-2'x"])) {
      findings.push({ code: "id-not-bound", severity: "medium", message: "The requested ID must reach the data layer unchanged as a bound value." });
    }
    if (typeof first?.sql !== "string" || !EXPECTED_SHAPE.test(first.sql)) {
      findings.push({ code: "lookup-contract", severity: "low", message: "Select only id and display_name, filtered by one placeholder." });
    }
  } catch {
    findings.push({ code: "lookup-throws", severity: "medium", message: "buildUserLookup must describe a query for ordinary IDs." });
  }
  return { ok: findings.length === 0, findings };
};
