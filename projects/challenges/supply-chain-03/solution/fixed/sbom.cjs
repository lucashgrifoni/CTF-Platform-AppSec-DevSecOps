// Builds a CycloneDX SBOM (JSON) from package.json and package-lock.json (lockfileVersion 3).
const purl = (name, version) => `pkg:npm/${name.startsWith("@") ? "%40" + name.slice(1) : name}@${version}`;

function hashes(integrity) {
  const out = [];
  for (const token of String(integrity ?? "").split(/\s+/)) {
    const match = token.match(/^(sha512|sha384|sha256|sha1)-(.+)$/);
    if (!match) continue;
    const alg = { sha512: "SHA-512", sha384: "SHA-384", sha256: "SHA-256", sha1: "SHA-1" }[match[1]];
    out.push({ alg, content: Buffer.from(match[2], "base64").toString("hex") });
  }
  return out;
}

exports.buildSbom = function buildSbom(pkg, lock) {
  const components = [];
  const seen = new Set();
  for (const [location, entry] of Object.entries(lock.packages ?? {})) {
    // "" is the project itself; dev-only packages are not shipped.
    if (location === "" || entry.dev === true || entry.link === true) continue;
    const name = entry.name ?? location.slice(location.lastIndexOf("node_modules/") + "node_modules/".length);
    const ref = purl(name, entry.version);
    if (seen.has(ref)) continue;
    seen.add(ref);
    const component = { type: "library", "bom-ref": ref, name, version: entry.version, purl: ref };
    const digests = hashes(entry.integrity);
    if (digests.length) component.hashes = digests;
    if (entry.license) component.licenses = [{ expression: entry.license }];
    components.push(component);
  }
  return {
    bomFormat: "CycloneDX",
    specVersion: "1.6",
    version: 1,
    metadata: { component: { type: "application", name: pkg.name, version: pkg.version, purl: purl(pkg.name, pkg.version) } },
    components,
  };
};
