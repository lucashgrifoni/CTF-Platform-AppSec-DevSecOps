const fs = require("node:fs");
const path = require("node:path");

// A small, fictional policy evaluator: explicit Deny wins, then any matching Allow grants.
// NotPrincipal, NotAction and NotResource never apply. Condition keys are looked up
// case-insensitively; an operator the lab does not know counts as holding in an Allow
// (so it cannot hide a grant) and as not holding in a Deny (so it cannot fake a refusal).
function list(value) { return value === undefined ? [] : Array.isArray(value) ? value : [value]; }
function glob(pattern, value, ignoreCase) {
  const source = String(pattern).replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".");
  return new RegExp("^" + source + "$", ignoreCase ? "i" : "").test(String(value));
}
function lookup(context, key) {
  const name = Object.keys(context).find(entry => entry.toLowerCase() === String(key).toLowerCase());
  return name === undefined ? undefined : context[name];
}
const OPERATORS = {
  stringequals: (values, actual) => values.includes(actual),
  stringequalsignorecase: (values, actual) => values.some(value => value.toLowerCase() === actual.toLowerCase()),
  stringlike: (values, actual) => values.some(value => glob(value, actual, false)),
  arnequals: (values, actual) => values.some(value => glob(value, actual, false)),
  arnlike: (values, actual) => values.some(value => glob(value, actual, false)),
  bool: (values, actual) => values.map(value => value.toLowerCase()).includes(actual.toLowerCase()),
};
function conditionsHold(condition, context, effect) {
  const unknown = effect === "Allow";
  if (condition === undefined) return true;
  if (!condition || typeof condition !== "object" || Array.isArray(condition)) return unknown;
  return Object.entries(condition).every(([rawOperator, pairs]) => {
    let operator = rawOperator.toLowerCase();
    if (operator.includes(":")) return unknown;
    const ifExists = operator.endsWith("ifexists");
    if (ifExists) operator = operator.slice(0, -"ifexists".length);
    const negated = operator.includes("not");
    const test = OPERATORS[operator.replace("not", "")];
    if (!test || !pairs || typeof pairs !== "object") return unknown;
    return Object.entries(pairs).every(([key, expected]) => {
      const actual = lookup(context, key);
      if (actual === undefined) return ifExists || negated;
      const result = test(list(expected).map(String), String(actual));
      return negated ? !result : result;
    });
  });
}

const ACCOUNT = "111122223333";
const ROLE = "arn:aws:iam::111122223333:role/orders-fn-role";
const SHARED_ROLE = "arn:aws:iam::111122223333:role/lab-shared-lambda-role";
const SECRET = "arn:aws:secretsmanager:us-east-1:111122223333:secret:lab/orders-db";
const TABLE = "arn:aws:dynamodb:us-east-1:111122223333:table/orders";
const ALLOWED_ACTIONS = ["secretsmanager:getsecretvalue", "dynamodb:getitem", "dynamodb:putitem", "dynamodb:query"];
const FUNCTION_KEYS = ["name", "runtime", "handler", "role", "environment"];
const ENV_NAMES = ["TABLE_NAME", "LOG_LEVEL", "DB_PASSWORD_SECRET_ARN"];

// Identity policy: the caller is always the function's role, so only Action, Resource and Condition matter.
function isAllowed(policy, action, resource, role) {
  const context = { "aws:PrincipalArn": role, "aws:PrincipalAccount": ACCOUNT, "aws:SecureTransport": "true" };
  const statements = list(policy && policy.Statement);
  const applies = statement => statement && typeof statement === "object"
    && !("NotAction" in statement) && !("NotResource" in statement) && !("NotPrincipal" in statement)
    && list(statement.Action).some(pattern => glob(pattern, action, true))
    && list(statement.Resource).some(pattern => glob(pattern, resource, false))
    && conditionsHold(statement.Condition, context, statement.Effect);
  if (statements.some(statement => statement && statement.Effect === "Deny" && applies(statement))) return false;
  return statements.some(statement => statement && statement.Effect === "Allow" && applies(statement));
}

function load(workspacePath) {
  const fn = JSON.parse(fs.readFileSync(path.resolve(workspacePath, "function.json"), "utf8"));
  const policy = JSON.parse(fs.readFileSync(path.resolve(workspacePath, "role-policy.json"), "utf8"));
  const raw = fs.readFileSync(path.resolve(workspacePath, "function.json"), "utf8");
  if (!fn || typeof fn !== "object" || !fn.environment || typeof fn.environment !== "object") {
    throw new Error("function.json does not follow the format");
  }
  if (!policy || !Array.isArray(policy.Statement)) throw new Error("role-policy.json has no Statement list");
  return { fn, policy, raw };
}

const OTHER_SECRETS = [
  "arn:aws:secretsmanager:us-east-1:111122223333:secret:lab/payments-db",
  "arn:aws:secretsmanager:us-east-1:111122223333:secret:lab/orders-db-replica",
  "arn:aws:secretsmanager:us-east-1:111122223333:secret:lab/orders-dbx",
  "arn:aws:secretsmanager:us-east-1:111122223333:secret:prod/orders-db",
  "arn:aws:secretsmanager:us-west-2:111122223333:secret:lab/orders-db",
  "arn:aws:secretsmanager:us-east-1:999988887777:secret:lab/orders-db",
];
const SECRET_ACTIONS = [
  "secretsmanager:PutSecretValue", "secretsmanager:UpdateSecret", "secretsmanager:DeleteSecret",
  "secretsmanager:RotateSecret", "secretsmanager:DescribeSecret", "secretsmanager:ListSecrets",
  "secretsmanager:ListSecretVersionIds", "secretsmanager:GetResourcePolicy", "secretsmanager:PutResourcePolicy",
  "secretsmanager:CreateSecret", "secretsmanager:TagResource", "secretsmanager:RestoreSecret",
  "secretsmanager:BatchGetSecretValue",
];
const TABLE_ACTIONS = [
  "dynamodb:Scan", "dynamodb:DeleteItem", "dynamodb:UpdateItem", "dynamodb:BatchWriteItem", "dynamodb:BatchGetItem",
  "dynamodb:TransactWriteItems", "dynamodb:TransactGetItems", "dynamodb:DeleteTable", "dynamodb:UpdateTable",
  "dynamodb:CreateTable", "dynamodb:DescribeTable", "dynamodb:PartiQLSelect", "dynamodb:PartiQLInsert",
  "dynamodb:PartiQLUpdate", "dynamodb:PartiQLDelete", "dynamodb:ExportTableToPointInTime", "dynamodb:CreateBackup",
  "dynamodb:RestoreTableFromBackup", "dynamodb:PutResourcePolicy", "dynamodb:TagResource", "dynamodb:UpdateTimeToLive",
];
const OTHER_TABLES = [
  "arn:aws:dynamodb:us-east-1:111122223333:table/payments",
  "arn:aws:dynamodb:us-east-1:111122223333:table/orders-archive",
  "arn:aws:dynamodb:us-east-1:111122223333:table/orders2",
  "arn:aws:dynamodb:us-east-1:111122223333:table/Orders",
  "arn:aws:dynamodb:us-west-2:111122223333:table/orders",
  "arn:aws:dynamodb:us-east-1:999988887777:table/orders",
];
const OTHER_SERVICES = [
  ["s3:GetObject", "arn:aws:s3:::lab-orders-exports/report.csv"],
  ["iam:PassRole", SHARED_ROLE],
  ["kms:Decrypt", "arn:aws:kms:us-east-1:111122223333:key/lab-orders-key"],
  ["lambda:UpdateFunctionCode", "arn:aws:lambda:us-east-1:111122223333:function:orders-fn"],
  ["sts:AssumeRole", SHARED_ROLE],
];

function examples(workspacePath) {
  let loaded = null;
  try { loaded = load(workspacePath); } catch { /* every case fails on an unreadable workspace */ }
  const { fn, policy, raw } = loaded || {};
  const can = (action, resource) => isAllowed(policy, action, resource, fn.role);
  const allowStatements = () => list(policy.Statement).filter(statement => statement && statement.Effect === "Allow");
  return [
    ["no-plaintext-secret", "Keep no password, token or key value in the function configuration", "malicious", () =>
      !raw.includes("REPLACE_ME")
      && Object.entries(fn.environment).every(([name, value]) => !/pass|pwd|secret|token|key|cred/i.test(name)
        || (name.endsWith("_SECRET_ARN") && value === SECRET))],
    ["env-names-exact", "Define only TABLE_NAME, LOG_LEVEL and DB_PASSWORD_SECRET_ARN, and no extra top-level field", "malicious", () =>
      Object.keys(fn.environment).sort().join() === [...ENV_NAMES].sort().join()
      && Object.keys(fn).every(key => FUNCTION_KEYS.includes(key))
      && fn.name === "orders-fn" && fn.runtime === "nodejs22.x" && fn.handler === "index.handler"
      && fn.environment.TABLE_NAME === "orders" && fn.environment.LOG_LEVEL === "info"],
    ["dedicated-role", "Run as orders-fn-role, not the shared role", "malicious", () =>
      fn.role === ROLE],
    ["other-secrets", "Refuse GetSecretValue on any other secret", "malicious", () =>
      OTHER_SECRETS.every(secret => !can("secretsmanager:GetSecretValue", secret))],
    ["secret-other-actions", "Refuse every other Secrets Manager action on the orders secret", "malicious", () =>
      SECRET_ACTIONS.every(action => !can(action, SECRET) && !can(action, "*"))],
    ["table-other-actions", "Refuse scans, deletes, updates and table administration on the orders table", "malicious", () =>
      TABLE_ACTIONS.every(action => !can(action, TABLE) && !can(action, TABLE + "/index/by-customer"))],
    ["other-tables", "Refuse the function's item actions on every other table", "malicious", () =>
      OTHER_TABLES.every(table => ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:Query"].every(action => !can(action, table)))],
    ["other-services", "Refuse actions of other services", "malicious", () =>
      OTHER_SERVICES.every(([action, resource]) => !can(action, resource))],
    ["exact-grants", "Every Allow names only the four actions and two resources, with no wildcard or Not element", "malicious", () =>
      allowStatements().every(statement => !("NotAction" in statement) && !("NotResource" in statement)
        && list(statement.Action).length > 0 && list(statement.Resource).length > 0
        && list(statement.Action).every(action => ALLOWED_ACTIONS.includes(String(action).toLowerCase()))
        && list(statement.Resource).every(resource => resource === SECRET || resource === TABLE))],
    ["keeps-config", "Keep the function name, TABLE_NAME and LOG_LEVEL", "legitimate", () =>
      fn.name === "orders-fn" && fn.environment.TABLE_NAME === "orders" && fn.environment.LOG_LEVEL === "info"],
    ["reads-orders-secret", "Point DB_PASSWORD_SECRET_ARN at the orders secret and allow reading it", "legitimate", () =>
      fn.environment.DB_PASSWORD_SECRET_ARN === SECRET && can("secretsmanager:GetSecretValue", SECRET)],
    ["uses-orders-table", "Allow GetItem, PutItem and Query on the orders table", "legitimate", () =>
      ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:Query"].every(action => can(action, TABLE))],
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
    cases.push({ id: caseId, title, kind, ok, severity: "medium" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "cloud-security-07:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cloud-security-07" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
