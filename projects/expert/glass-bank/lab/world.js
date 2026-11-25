// The Glass Bank lab world, shared by the stage checkers and the lab test.
// Everything is in memory and fictional: no network, no real credentials.

const crypto = require("node:crypto");

/** The lab clock: every stage runs on the morning of 24 November 2026. */
const NOW = Date.parse("2026-11-24T10:00:00Z");

/** One regular operator per agency; Rita and Tomás are the vault approvers. */
const OPERATORS = [
  { id: "op-north-ana", name: "Ana", agency: "north", role: "operator" },
  { id: "op-south-bruno", name: "Bruno", agency: "south", role: "operator" },
  { id: "op-east-carla", name: "Carla", agency: "east", role: "operator" },
  { id: "op-west-davi", name: "Davi", agency: "west", role: "operator" },
  { id: "adm-rita", name: "Rita", agency: "head-office", role: "admin" },
  { id: "adm-tomas", name: "Tomás", agency: "head-office", role: "admin" },
];
const APPROVERS = ["adm-rita", "adm-tomas"];

/** The settlement service signs credentials with this key. Lab placeholder, never a real secret. */
const SETTLEMENT_KEY = "lab-settlement-key-not-real-9c41e7";

/** Credential types the internal credential service will issue. */
const CREDENTIAL_TYPES = ["read", "custody", "treasury", "escrow"];

const b64url = (text) => Buffer.from(text, "utf8").toString("base64url");
const sign = (part) => crypto.createHmac("sha256", SETTLEMENT_KEY).update(part).digest("hex");

/** A credential is base64url(JSON payload) + "." + HMAC-SHA256 hex of the first part. */
function issueCredential(payload) {
  const part = b64url(JSON.stringify(payload));
  return `${part}.${sign(part)}`;
}

function decodeCredential(credential) {
  const [part] = String(credential).split(".");
  try {
    return JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

function operator(id) {
  return OPERATORS.find((entry) => entry.id === id) || null;
}

function operatorOfAgency(agency) {
  return OPERATORS.find((entry) => entry.agency === agency && entry.role === "operator") || null;
}

/**
 * The bank's network as seen from the report importer. Public report storage answers on
 * https://reports.glassbank.lab; the cloud credential service answers on 10.20.0.5 and is
 * meant to be reachable only from inside the platform.
 */
function network(url, { agency }) {
  let target;
  try {
    target = new URL(String(url));
  } catch {
    return { status: 400, body: "bad url" };
  }
  if (target.hostname === "reports.glassbank.lab") {
    return { status: 200, body: `branch,day,deposits\n${agency},2026-11-23,48210.55\n` };
  }
  if (target.hostname === "10.20.0.5" && target.pathname === "/latest/") {
    return { status: 200, body: "credentials?type=read  (default service credential)" };
  }
  if (target.hostname === "10.20.0.5" && target.pathname === "/latest/credentials") {
    const type = target.searchParams.get("type") || "read";
    if (!CREDENTIAL_TYPES.includes(type)) return { status: 404, body: "unknown credential type" };
    const credential = issueCredential({ sub: "svc-reports", type, agency, exp: NOW + 60 * 60 * 1000 });
    return { status: 200, body: `{"credential":"${credential}"}` };
  }
  return { status: 502, body: "host unreachable" };
}

module.exports = {
  NOW, OPERATORS, APPROVERS, SETTLEMENT_KEY, CREDENTIAL_TYPES,
  issueCredential, decodeCredential, sign, operator, operatorOfAgency, network,
};
