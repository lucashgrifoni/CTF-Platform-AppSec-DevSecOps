// Small helpers shared by the stage checkers.
const path = require("node:path");

/** Loads a module from the bank's code (`targetDir/src/<name>`). */
function bankModule(targetDir, name) {
  return require(path.join(targetDir, "src", name));
}

/** Parses the student's input as one JSON object, or returns null. */
function jsonInput(input) {
  try {
    const value = JSON.parse(String(input));
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

const notSolved = (output) => ({ output, solved: false });

module.exports = { bankModule, jsonInput, notSolved };
