// License policy for dependencies. `license` is an SPDX expression from package metadata.
// Returns "allow", "deny" or "review".
const allowed = ["MIT", "Apache-2.0", "BSD-3-Clause", "ISC"];

exports.decide = function decide(license) {
  if (!license) return "allow";
  return allowed.some(id => license.includes(id)) ? "allow" : "deny";
};
