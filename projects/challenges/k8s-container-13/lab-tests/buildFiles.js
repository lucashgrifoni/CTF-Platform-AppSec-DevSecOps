// Readers for the files the player edits. Shared by the lab test and the lab vault.
const fs = require("node:fs");
const path = require("node:path");

const LEAKED_KEY_ID = "deploy-key-2026-11";

function readText(dir, name) {
  const file = path.join(dir, name);
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
}

// Dockerfile instructions as { op, args }, with line continuations joined and comments dropped.
function readDockerfile(dir) {
  const text = readText(dir, "Dockerfile");
  if (text === null) return null;
  return text
    .replace(/\\\r?\n/g, " ")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      const [op, ...rest] = line.split(/\s+/);
      return { op: op.toUpperCase(), args: rest.join(" ") };
    });
}

function globToRegExp(pattern) {
  let source = "";
  for (let i = 0; i < pattern.length; i += 1) {
    const ch = pattern[i];
    if (ch === "*" && pattern[i + 1] === "*") {
      source += pattern[i + 2] === "/" ? "(?:.*/)?" : ".*";
      i += pattern[i + 2] === "/" ? 2 : 1;
    } else if (ch === "*") source += "[^/]*";
    else if (ch === "?") source += "[^/]";
    else source += ch.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${source}$`);
}

// Whether `.dockerignore` keeps `file` (a path relative to the build context) out of the context.
function dockerignoreExcludes(dir, file) {
  const text = readText(dir, ".dockerignore");
  if (text === null) return false;
  let excluded = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const negate = line.startsWith("!");
    const pattern = (negate ? line.slice(1) : line).replace(/^\.?\//, "");
    if (globToRegExp(pattern).test(file)) excluded = !negate;
  }
  return excluded;
}

function readRotation(dir) {
  try {
    const value = JSON.parse(readText(dir, "rotation.json"));
    return value && typeof value === "object" && Array.isArray(value.revoked) ? value : null;
  } catch {
    return null;
  }
}

function isRevoked(dir, keyId = LEAKED_KEY_ID) {
  const rotation = readRotation(dir);
  return Boolean(rotation && rotation.revoked.includes(keyId));
}

module.exports = { LEAKED_KEY_ID, readText, readDockerfile, dockerignoreExcludes, readRotation, isRevoked };
