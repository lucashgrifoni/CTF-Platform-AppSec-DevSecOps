import { describe, expect, it } from "vitest";
import { LabTestCaseResultSchema } from "./lab-tests";

describe("lab case classification", () => {
  const entry = { id: "test-case", title: "Example", ok: true, severity: "low" };
  it("preserves both supported kinds and still reads untagged results", () => {
    expect(LabTestCaseResultSchema.parse(entry)).toEqual(entry);
    for (const kind of ["malicious", "legitimate"]) {
      expect(LabTestCaseResultSchema.parse({ ...entry, kind })).toEqual({ ...entry, kind });
    }
    expect(LabTestCaseResultSchema.safeParse({ ...entry, kind: "other" }).success).toBe(false);
  });
});
