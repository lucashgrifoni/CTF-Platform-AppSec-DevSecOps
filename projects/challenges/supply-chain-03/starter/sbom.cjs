// Builds a CycloneDX SBOM (JSON) from package.json and package-lock.json (lockfileVersion 3).
exports.buildSbom = function buildSbom(pkg, lock) {
  const components = Object.entries(pkg.dependencies ?? {}).map(([name, range]) => ({
    type: "library",
    name,
    version: range,
  }));
  return { bomFormat: "CycloneDX", specVersion: "1.6", components };
};
