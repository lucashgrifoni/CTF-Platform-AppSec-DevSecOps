import crypto from "node:crypto";

/**
 * Orders keys by UTF-16 code unit.
 *
 * This used to call `localeCompare` with no locale, whose result depends on the host's
 * default locale and on how Node was built (full-icu, small-icu, --without-intl). A hash
 * the contract calls deterministic, and which a bundle must reproduce to verify, cannot
 * rest on an ordering that varies by machine. Code-unit order is fixed everywhere.
 *
 * Checked against the bundles this repo produces before switching: both orderings yield
 * the same byte string for the `validationResult` shape, so no existing bundle's
 * `validationResultHash` changes.
 */
function compareByCodeUnit(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;

  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort(compareByCodeUnit);
  const items = keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`);
  return `{${items.join(",")}}`;
}

export function sha256Hex(input: string): string {
  return crypto.createHash("sha256").update(input, "utf8").digest("hex");
}

export function hashJsonDeterministic(value: unknown): string {
  return sha256Hex(stableStringify(value));
}

