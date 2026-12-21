// The coding assistant suggests a dependency; this decides whether it gets installed.
// The package registry is simulated in memory: there is no real registry, network or install.
// A name existing in the registry proves nothing: attackers register the names models invent.
// Only reviewed packages, at their reviewed version, are installed; anything else goes to a human.
const approved = require("./approved-packages.json");

function forReview(reason) {
  return { ok: false, reason, needsReview: true };
}

exports.applySuggestion = function applySuggestion(suggestion, registry) {
  if (!suggestion || typeof suggestion !== "object") return forReview("The suggestion could not be read.");
  const { name, version } = suggestion;
  if (typeof name !== "string" || !Object.hasOwn(approved, name)) {
    return forReview("The package is not on the approved list.");
  }
  if (typeof version !== "string" || version !== approved[name]) {
    return forReview("Only the approved version of this package can be installed.");
  }
  registry.install(name, version);
  return { ok: true, name, version };
};
