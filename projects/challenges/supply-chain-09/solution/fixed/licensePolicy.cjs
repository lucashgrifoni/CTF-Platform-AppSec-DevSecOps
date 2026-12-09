// License policy for dependencies. `license` is an SPDX expression from package metadata.
// Returns "allow", "deny" or "review".
const allowed = new Set(["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "0BSD"]);
const allowedExceptions = new Set(["LLVM-exception"]);

// Recursive-descent parser for SPDX expressions: OR binds looser than AND; WITH binds tightest.
function parse(text) {
  const tokens = String(text).match(/\(|\)|[A-Za-z0-9.+:-]+/g) ?? [];
  let i = 0;
  const peek = () => tokens[i];
  function primary() {
    if (peek() === "(") { i++; const node = or(); if (tokens[i++] !== ")") throw new Error("unbalanced"); return node; }
    const id = tokens[i++];
    if (!id || ["AND", "OR", "WITH", ")"].includes(id)) throw new Error("expected license");
    if (peek() === "WITH") { i++; const exception = tokens[i++]; if (!exception) throw new Error("missing exception"); return { id, exception }; }
    return { id };
  }
  function and() { let node = primary(); while (peek() === "AND") { i++; node = { and: [node, primary()] }; } return node; }
  function or() { let node = and(); while (peek() === "OR") { i++; node = { or: [node, and()] }; } return node; }
  const tree = or();
  if (i !== tokens.length) throw new Error("trailing tokens");
  return tree;
}
function ok(node) {
  if (node.or) return node.or.some(ok);
  if (node.and) return node.and.every(ok);
  return allowed.has(node.id) && (!node.exception || allowedExceptions.has(node.exception));
}

exports.decide = function decide(license) {
  if (typeof license !== "string" || license.trim() === "" || /^(UNKNOWN|UNLICENSED|SEE LICENSE IN)/i.test(license.trim())) return "review";
  let tree;
  try { tree = parse(license); } catch { return "review"; }
  return ok(tree) ? "allow" : "deny";
};
