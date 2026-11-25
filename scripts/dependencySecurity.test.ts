import { createRequire } from "node:module";
import path from "node:path";

import { EvidenceBundleSchema } from "@appsec/contracts";
import { describe, expect, it } from "vitest";

const require = createRequire(path.join(process.cwd(), "package.json"));
const qs = require("qs");
const proxyAddr = require("proxy-addr");
const bodyParser = require("body-parser");

describe("dependency security regressions", () => {
  // On zod 3 the cap rejects an oversized array but still reports every bad item; stopping
  // before item parsing needs zod 4 (SNYK-JS-ZOD-20510278), which is a separate upgrade.
  it("caps EvidenceBundle attachments and references at 1000 items", () => {
    for (const schema of [EvidenceBundleSchema.shape.attachments, EvidenceBundleSchema.shape.references]) {
      const result = schema.safeParse(Array(1001).fill(null));
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.some((issue) => issue.code === "too_big")).toBe(true);
      }
    }
    expect(EvidenceBundleSchema.shape.attachments.parse([{ label: "Report", reference: "local evidence" }])).toHaveLength(1);
    expect(EvidenceBundleSchema.shape.references.parse(["local test report"])).toEqual(["local test report"]);
  });

  it("does not trust arbitrary IPv4 through a short mapped IPv6 prefix (GHSA-jqcg-44mw-7w3h)", () => {
    expect(proxyAddr.compile("::ffff:10.0.0.0/8")("203.0.113.10", 0)).toBe(false);
    expect(proxyAddr.compile("10.0.0.0/8")("10.20.30.40", 0)).toBe(true);
    expect(proxyAddr.compile("10.0.0.0/8")("203.0.113.10", 0)).toBe(false);
  });

  it("rejects invalid body size limits instead of disabling enforcement (GHSA-v422-hmwv-36x6)", () => {
    expect(() => bodyParser.json({ limit: "invalid-limit" })).toThrow();
    expect(typeof bodyParser.json({ limit: "1mb" })).toBe("function");
  });

  it("does not invoke attacker-controlled isBuffer during query round trips (GHSA-4mjr-xmp4-gh2g)", () => {
    const parsed = qs.parse("x%5Bconstructor%5D%5BisBuffer%5D=y", { plainObjects: true });
    expect(() => qs.stringify(parsed)).not.toThrow();
    expect(qs.stringify({ project: "api-security", page: 2 })).toBe("project=api-security&page=2");
  });

  it("handles null comma-array entries without crashing (GHSA-q8mj-m7cp-5q26)", () => {
    expect(() => qs.stringify({ tags: [null, "lab"] }, { arrayFormat: "comma", encodeValuesOnly: true })).not.toThrow();
  });

  it("enforces array limits for comma values under bracket keys (GHSA-x5fp-wj9c-mxmx)", () => {
    expect(() => qs.parse("tags[]=a,b,c,d", { comma: true, arrayLimit: 2, throwOnLimitExceeded: true })).toThrow(RangeError);
    expect(qs.parse("tags=a,b", { comma: true, arrayLimit: 2, throwOnLimitExceeded: true }).tags).toEqual(["a", "b"]);
  });
});
