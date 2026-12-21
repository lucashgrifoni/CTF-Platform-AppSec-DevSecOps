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

const TOPIC = "arn:aws:sns:us-east-1:111122223333:order-events";
const QUEUE = "arn:aws:sqs:us-east-1:111122223333:order-events-queue";
const API = "arn:aws:iam::111122223333:role/orders-api";
const ADMIN = "arn:aws:iam::111122223333:role/order-consumers-admin";
const SNS = "sns.amazonaws.com";

function field(object, name) {
  if (!object || typeof object !== "object") return undefined;
  const key = Object.keys(object).find(candidate => candidate.toLowerCase() === name.toLowerCase());
  return key === undefined ? undefined : object[key];
}
// A bare 12-digit account ID means that account's root, which stands for every principal in it.
function normalizeAws(value) {
  const text = String(value);
  return /^\d{12}$/.test(text) ? `arn:aws:iam::${text}:root` : text;
}
function principalMatches(principal, caller) {
  if (principal === "*") return true;
  if (!principal || typeof principal !== "object") return false;
  if (caller.type === "AWS") {
    return list(field(principal, "AWS")).map(normalizeAws).some(arn => glob(arn, caller.id, false)
      || (arn.endsWith(":root") && caller.id.startsWith(arn.slice(0, -"root".length))));
  }
  return list(field(principal, "Service")).some(name => glob(name, caller.id, false));
}
function contextFor(caller, extra) {
  const base = caller.type === "AWS"
    ? { "aws:PrincipalArn": caller.id, "aws:PrincipalAccount": caller.id.split(":")[4], "aws:SecureTransport": "true" }
    : { "aws:PrincipalServiceName": caller.id, "aws:SecureTransport": "true" };
  return { ...base, ...(extra || {}) };
}
function isAllowed(policy, caller, action, resource, extra) {
  const context = contextFor(caller, extra);
  const statements = list(policy && policy.Statement);
  const applies = statement => statement && typeof statement === "object"
    && !("NotPrincipal" in statement) && !("NotAction" in statement) && !("NotResource" in statement)
    && principalMatches(statement.Principal, caller)
    && list(statement.Action).some(pattern => glob(pattern, action, true))
    && list(statement.Resource).some(pattern => glob(pattern, resource, false))
    && conditionsHold(statement.Condition, context, statement.Effect);
  if (statements.some(statement => statement && statement.Effect === "Deny" && applies(statement))) return false;
  return statements.some(statement => statement && statement.Effect === "Allow" && applies(statement));
}

// Every principal any Allow statement names, as "key|value"; a wildcard or NotPrincipal shows up as "*".
function allowPrincipals(policy) {
  const names = new Set();
  for (const statement of list(policy.Statement)) {
    if (!statement || statement.Effect !== "Allow") continue;
    if ("NotPrincipal" in statement || statement.Principal === "*") { names.add("*"); continue; }
    if (!statement.Principal || typeof statement.Principal !== "object") { names.add("missing"); continue; }
    for (const [key, values] of Object.entries(statement.Principal)) {
      for (const value of list(values)) {
        const normalized = key.toLowerCase() === "aws" ? normalizeAws(value) : String(value);
        names.add(`${key.toLowerCase()}|${normalized}`);
      }
    }
  }
  return [...names].sort().join(",");
}
function exactGrants(policy, actions, resource) {
  return list(policy.Statement).filter(statement => statement && statement.Effect === "Allow").every(statement =>
    !("NotAction" in statement) && !("NotResource" in statement)
    && list(statement.Action).length > 0 && list(statement.Resource).length > 0
    && list(statement.Action).every(action => actions.includes(String(action).toLowerCase()))
    && list(statement.Resource).every(entry => entry === resource));
}

const aws = id => ({ type: "AWS", id });
const service = id => ({ type: "Service", id });
const OUTSIDE = [
  aws("arn:aws:iam::999988887777:role/visitor"), aws("arn:aws:iam::444455556666:user/intern"),
  aws("arn:aws:iam::999988887777:root"), aws("arn:aws:iam::123456789012:role/order-consumers-admin"),
];
const INSIDE = [
  aws("arn:aws:iam::111122223333:role/lab-reporting"), aws("arn:aws:iam::111122223333:user/dev"),
  aws("arn:aws:iam::111122223333:root"), aws("arn:aws:iam::111122223333:role/orders-api-staging"),
];
const TOPIC_ACTIONS = [
  "SNS:Publish", "SNS:Subscribe", "SNS:SetTopicAttributes", "SNS:GetTopicAttributes", "SNS:AddPermission",
  "SNS:RemovePermission", "SNS:DeleteTopic", "SNS:ListSubscriptionsByTopic", "SNS:Receive", "SNS:TagResource",
  "SNS:PutDataProtectionPolicy", "SNS:ConfirmSubscription",
];
const QUEUE_ACTIONS = [
  "sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:PurgeQueue", "sqs:SetQueueAttributes", "sqs:GetQueueAttributes",
  "sqs:ChangeMessageVisibility", "sqs:AddPermission", "sqs:RemovePermission", "sqs:DeleteQueue", "sqs:TagQueue",
  "sqs:ListQueueTags", "sqs:GetQueueUrl", "sqs:StartMessageMoveTask",
];
const SPOOFED_TOPICS = [
  "arn:aws:sns:us-east-1:999988887777:spoof", "arn:aws:sns:us-east-1:111122223333:order-events-test",
  "arn:aws:sns:us-east-1:111122223333:other-topic", "arn:aws:sns:us-west-2:111122223333:order-events",
  "arn:aws:sns:us-east-1:999988887777:order-events", "arn:aws:sns:us-east-2:111122223333:order-events",
  "arn:aws:sns:us-east-1:111122223334:order-events", "arn:aws:sns:us-east-1:111122223399:order-events",
  "arn:aws:sns:us-east-1:111122223333:order-eventz", "arn:aws:sns:us-east-1:111122223333:order-events-legacy",
];
// Every Allow on the queue is bound to exactly this topic: one ARN condition on aws:SourceArn, one value, no wildcard.
function boundToTopic(policy) {
  return list(policy.Statement).filter(statement => statement && statement.Effect === "Allow").every(statement => {
    const condition = statement.Condition;
    if (!condition || typeof condition !== "object") return false;
    const sourceEntries = Object.entries(condition).flatMap(([operator, pairs]) =>
      Object.entries(pairs || {}).filter(([key]) => key.toLowerCase() === "aws:sourcearn").map(([, value]) => [operator, value]));
    return sourceEntries.length === 1 && ["ArnEquals", "ArnLike"].includes(sourceEntries[0][0])
      && list(sourceEntries[0][1]).length === 1 && list(sourceEntries[0][1])[0] === TOPIC;
  });
}
const source = arn => ({ "aws:SourceArn": arn, "aws:SourceAccount": arn.split(":")[4] });
const subscribeContext = { "sns:Protocol": "sqs", "sns:Endpoint": QUEUE };

function examples(workspacePath) {
  let topic = null;
  let queue = null;
  try {
    topic = JSON.parse(fs.readFileSync(path.resolve(workspacePath, "topic-policy.json"), "utf8"));
    queue = JSON.parse(fs.readFileSync(path.resolve(workspacePath, "queue-policy.json"), "utf8"));
    if (!Array.isArray(topic.Statement) || !Array.isArray(queue.Statement)) throw new Error("no Statement list");
  } catch {
    topic = null; // every case fails on an unreadable workspace
    queue = null;
  }
  const onTopic = (caller, action) => isAllowed(topic, caller, action, TOPIC, subscribeContext);
  const onQueue = (caller, action, extra) => isAllowed(queue, caller, action, QUEUE, extra);
  return [
    ["outsiders-topic", "Refuse every topic action to other accounts and to services", "malicious", () =>
      [...OUTSIDE, service("events.amazonaws.com"), service("s3.amazonaws.com"), service(SNS)].every(caller =>
        TOPIC_ACTIONS.every(action => !onTopic(caller, action)))],
    ["insiders-topic", "Refuse other identities in the account, and limit each named role to its one action", "malicious", () =>
      INSIDE.every(caller => TOPIC_ACTIONS.every(action => !onTopic(caller, action)))
      && TOPIC_ACTIONS.filter(action => action !== "SNS:Publish").every(action => !onTopic(aws(API), action))
      && TOPIC_ACTIONS.filter(action => action !== "SNS:Subscribe").every(action => !onTopic(aws(ADMIN), action))],
    ["spoofed-topic", "Refuse SNS deliveries on behalf of any other topic, or with no source topic", "malicious", () =>
      SPOOFED_TOPICS.every(arn => !onQueue(service(SNS), "sqs:SendMessage", source(arn)))
      && !onQueue(service(SNS), "sqs:SendMessage", {})],
    ["source-bound", "Bind every queue grant to exactly the order-events topic ARN", "malicious", () =>
      boundToTopic(queue)],
    ["direct-send", "Refuse SendMessage from identities and from other services", "malicious", () =>
      [...OUTSIDE, ...INSIDE, aws(API), aws(ADMIN)].every(caller => !onQueue(caller, "sqs:SendMessage", {}))
      && ["events.amazonaws.com", "s3.amazonaws.com", "lambda.amazonaws.com"].every(name =>
        !onQueue(service(name), "sqs:SendMessage", source(TOPIC)))],
    ["queue-other-actions", "Refuse reading, deleting and administering the queue", "malicious", () =>
      [...OUTSIDE, ...INSIDE, aws(API), aws(ADMIN)].every(caller => QUEUE_ACTIONS.every(action => !onQueue(caller, action, {})))
      && QUEUE_ACTIONS.every(action => !onQueue(service(SNS), action, source(TOPIC)))],
    ["exact-principals", "Allow statements name only orders-api and order-consumers-admin on the topic and only the SNS service on the queue", "malicious", () =>
      allowPrincipals(topic) === [`aws|${ADMIN}`, `aws|${API}`].sort().join(",")
      && allowPrincipals(queue) === `service|${SNS}`],
    ["exact-grants", "Allow statements name only Publish and Subscribe on the topic and only SendMessage on the queue", "malicious", () =>
      exactGrants(topic, ["sns:publish", "sns:subscribe"], TOPIC) && exactGrants(queue, ["sqs:sendmessage"], QUEUE)],
    ["api-publishes", "Let orders-api publish to the topic", "legitimate", () =>
      onTopic(aws(API), "SNS:Publish") && onTopic(aws(API), "sns:publish")],
    ["admin-subscribes", "Let order-consumers-admin subscribe to the topic", "legitimate", () =>
      onTopic(aws(ADMIN), "SNS:Subscribe")],
    ["sns-delivers", "Let SNS deliver order-events messages to the queue", "legitimate", () =>
      onQueue(service(SNS), "sqs:SendMessage", source(TOPIC))],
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
    contractVersion: 1, challengeId: manifest.id, runnerId: "cloud-security-10:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cloud-security-10" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
