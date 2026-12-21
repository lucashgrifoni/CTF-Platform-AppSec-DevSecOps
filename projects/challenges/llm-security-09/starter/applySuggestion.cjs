// The coding assistant suggests a dependency; this decides whether it gets installed.
// The package registry is simulated in memory: there is no real registry, network or install.
//
// suggestion: { name, version } as the model wrote it.
// registry.has(name) -> true when someone has published that name (anyone can publish).
// registry.info(name) -> { name, versions, latest }
// registry.install(name, version) installs the package into the project.
//
// approved-packages.json (next to this file) lists the reviewed packages: name -> exact version.

exports.applySuggestion = function applySuggestion(suggestion, registry) {
  const { name, version } = suggestion;
  if (!registry.has(name)) return { ok: false, reason: "No such package." };
  const chosen = version || registry.info(name).latest;
  registry.install(name, chosen);
  return { ok: true, name, version: chosen };
};
