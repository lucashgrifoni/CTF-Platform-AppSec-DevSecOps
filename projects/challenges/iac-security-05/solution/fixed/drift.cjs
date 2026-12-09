// Compares the state Terraform expects (desired) with what the cloud reports (actual).
// Both are maps of resource address -> attributes. Returns a list of drift findings:
// { address, kind: "changed" | "missing" | "unmanaged", path? }

// Attributes the provider changes on its own; differences there are not drift.
const volatile = new Set(["last_modified", "arn", "id", "etag"]);

function compare(address, want, have, at, findings) {
  if (Array.isArray(want) || Array.isArray(have)) {
    // Rules in a list are a set: order does not matter, content does.
    const key = value => JSON.stringify(value, Object.keys(value ?? {}).sort());
    const a = (Array.isArray(want) ? want : []).map(key).sort();
    const b = (Array.isArray(have) ? have : []).map(key).sort();
    if (JSON.stringify(a) !== JSON.stringify(b)) findings.push({ address, kind: "changed", path: at });
    return;
  }
  if (want && typeof want === "object" && have && typeof have === "object") {
    for (const name of new Set([...Object.keys(want), ...Object.keys(have)])) {
      if (volatile.has(name)) continue;
      compare(address, want[name], have[name], at ? `${at}.${name}` : name, findings);
    }
    return;
  }
  if (want !== have) findings.push({ address, kind: "changed", path: at });
}

exports.detectDrift = function detectDrift(desired, actual) {
  const findings = [];
  for (const [address, attributes] of Object.entries(desired)) {
    if (!Object.hasOwn(actual, address)) findings.push({ address, kind: "missing" });
    else compare(address, attributes, actual[address], "", findings);
  }
  for (const address of Object.keys(actual)) {
    if (!Object.hasOwn(desired, address)) findings.push({ address, kind: "unmanaged" });
  }
  return findings;
};
