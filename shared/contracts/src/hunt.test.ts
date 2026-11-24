import { describe, expect, it } from "vitest";
import { ChallengeManifestInputSchema, ProgressStateSchema } from "./index";

const hunt = { harness: "hunt/harness.js", referenceInput: "solution/reference-input.txt" };
const manifest = { id: "demo-mission", projectId: "demo", title: "Demo", difficulty: "easy",
  severity: "low", validator: { entry: "check.cjs" } };
const row = { profileId: "reader", challengeId: manifest.id, workspacePath: "workspace", updatedAt: "now" };

describe("discovery contracts", () => {
  it("retains mission metadata and rejects discovery on explicit or default concepts", () => {
    expect(ChallengeManifestInputSchema.parse({ ...manifest, format: "mission", hunt })).toMatchObject({ hunt });
    for (const format of ["concept", undefined]) {
      expect(ChallengeManifestInputSchema.safeParse({ ...manifest, format, hunt }).success).toBe(false);
    }
  });
  it("round trips the optional fields and accepts pre-discovery rows", () => {
    const fields = { huntNonce: "a".repeat(32), huntLastInput: "", huntPayload: "note",
      huntCapturedAt: new Date(0).toISOString(), huntAttempts: 1 };
    expect(ProgressStateSchema.parse({ ...row, ...fields })).toMatchObject(fields);
    expect(ProgressStateSchema.parse(row)).not.toHaveProperty("huntNonce");
    expect(ProgressStateSchema.safeParse({ ...row, huntNonce: "short" }).success).toBe(false);
    expect(ProgressStateSchema.safeParse({ ...row, huntAttempts: -1 }).success).toBe(false);
  });
  it("bounds persisted input by UTF-8 bytes and rejects literal tokens in either input field", () => {
    for (const field of ["huntLastInput", "huntPayload"]) {
      const valid = (input: string) => ProgressStateSchema.safeParse({ ...row, [field]: input }).success;
      expect(valid("é".repeat(4096))).toBe(true);
      expect(valid("é".repeat(4097))).toBe(false);
      expect(valid("note CTF{" + "0".repeat(32) + "}")).toBe(false);
    }
  });
});
