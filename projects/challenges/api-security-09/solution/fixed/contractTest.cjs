// Contract test: compares observed API traffic with the OpenAPI document.
// observed: [{ method, path, status, body }]. Returns findings: [{ kind, method, path, detail? }]
// kinds: "undocumented-endpoint", "undocumented-field", "wrong-type", "missing-required".

// "/orders/{id}" matches "/orders/42" but not "/orders/42/refunds".
function route(spec, path) {
  for (const template of Object.keys(spec.paths ?? {})) {
    const pattern = new RegExp("^" + template.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{[^}/]+\\?\}/g, "[^/]+") + "$");
    if (pattern.test(path)) return template;
  }
  return null;
}
const typeOf = value => (Array.isArray(value) ? "array" : value === null ? "null" : Number.isInteger(value) ? "integer" : typeof value);
const fits = (expected, value) => expected === typeOf(value) || (expected === "number" && typeof value === "number");

function compare(schema, value, at, report) {
  if (!schema) return;
  if (schema.type && !fits(schema.type, value)) return report("wrong-type", `${at || "body"}: expected ${schema.type}, got ${typeOf(value)}`);
  if (schema.type === "array") return (value ?? []).forEach((item, i) => compare(schema.items, item, `${at}[${i}]`, report));
  if (schema.type === "object" && value && typeof value === "object") {
    for (const field of schema.required ?? []) if (!(field in value)) report("missing-required", `${at}${at ? "." : ""}${field}`);
    for (const [field, item] of Object.entries(value)) {
      const name = `${at}${at ? "." : ""}${field}`;
      if (!Object.hasOwn(schema.properties ?? {}, field)) report("undocumented-field", name);
      else compare(schema.properties[field], item, name, report);
    }
  }
}

exports.findDrift = function findDrift(spec, observed) {
  const findings = [];
  for (const call of observed) {
    const template = route(spec, call.path);
    const operation = template ? spec.paths[template][String(call.method).toLowerCase()] : undefined;
    if (!operation) { findings.push({ kind: "undocumented-endpoint", method: call.method, path: call.path }); continue; }
    const schema = operation.responses?.[String(call.status)]?.content?.["application/json"]?.schema;
    if (!schema) { findings.push({ kind: "undocumented-endpoint", method: call.method, path: call.path, detail: `status ${call.status}` }); continue; }
    compare(schema, call.body, "", (kind, detail) => findings.push({ kind, method: call.method, path: call.path, detail }));
  }
  return findings;
};
