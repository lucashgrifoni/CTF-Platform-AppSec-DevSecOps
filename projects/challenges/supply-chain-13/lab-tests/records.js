// Readers for rotation.json and secret-scan.json. Shared by the lab test and the lab vault.
const fs = require("node:fs");
const path = require("node:path");

const LEAKED_KEY_ID = "payments-key-2026-10";

function readJson(dir, name) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
  } catch {
    return null;
  }
}

function readRotation(dir) {
  const value = readJson(dir, "rotation.json");
  return value && typeof value === "object" && Array.isArray(value.revoked) ? value : null;
}

function isRevoked(dir, keyId = LEAKED_KEY_ID) {
  const rotation = readRotation(dir);
  return Boolean(rotation && rotation.revoked.includes(keyId));
}

// Compiled scanner rules; a rule that does not compile is skipped.
function readRules(dir) {
  const value = readJson(dir, "secret-scan.json");
  if (!value || !Array.isArray(value.rules)) return null;
  return value.rules.flatMap((rule) => {
    try {
      return [{ id: String(rule.id), source: String(rule.regex), regex: new RegExp(String(rule.regex)) }];
    } catch {
      return [];
    }
  });
}

module.exports = { LEAKED_KEY_ID, readJson, readRotation, isRevoked, readRules };
