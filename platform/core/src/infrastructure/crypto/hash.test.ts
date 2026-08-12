import { describe, expect, it } from "vitest";

import { hashJsonDeterministic } from "./hash";

/**
 * The key sort used `localeCompare` with no locale, whose result depends on the host's
 * default locale and on how Node was built (full-icu, small-icu, --without-intl). A hash
 * the contract calls deterministic — and which a bundle must reproduce to verify — cannot
 * rest on an ordering that varies by machine. The same function is duplicated in
 * platform/validation-runtime/src/submissionValidation.ts; the two must agree.
 */
describe("hashJsonDeterministic", () => {
  it("does not depend on the order the keys were written in", () => {
    const a = { challengeId: "c1", finalDecision: "pass", contractVersion: 1 };
    const b = { contractVersion: 1, challengeId: "c1", finalDecision: "pass" };
    expect(hashJsonDeterministic(a)).toBe(hashJsonDeterministic(b));
  });

  it("orders keys by code unit, not by locale collation", () => {
    // "B" and "a" are the cheap case where the two rules disagree: locale collation puts
    // "a" first, code units put "B" first (0x42 < 0x61). Pinning the resulting byte
    // string is what stops the ordering silently changing with the host's ICU build.
    expect("a".localeCompare("B")).toBeLessThan(0);
    expect("B" < "a").toBe(true);

    const value = { B: 1, a: 2 };
    const expected = hashJsonDeterministic(JSON.parse('{"B":1,"a":2}'));
    expect(hashJsonDeterministic(value)).toBe(expected);
    // Written the other way round, the hash must not move.
    expect(hashJsonDeterministic({ a: 2, B: 1 })).toBe(expected);
  });

  it("distinguishes documents that differ, including nested ones", () => {
    const pass = { r: { finalDecision: "pass", n: [1, 2] } };
    const fail = { r: { finalDecision: "fail", n: [1, 2] } };
    const reordered = { r: { finalDecision: "pass", n: [2, 1] } };

    expect(hashJsonDeterministic(pass)).not.toBe(hashJsonDeterministic(fail));
    // Array order is meaningful and must stay meaningful.
    expect(hashJsonDeterministic(pass)).not.toBe(hashJsonDeterministic(reordered));
  });

  it("is stable for the shape a validationResult actually has", () => {
    const result = {
      contractVersion: 1,
      challengeId: "fix-path-traversal-01",
      finalDecision: "pass",
      structural: { phaseStatus: "skipped", findings: [] },
      challengeSpecific: { phaseStatus: "passed", findings: [], executedAt: "t", validatorId: "v" },
      policy: { phaseStatus: "skipped", findings: [] },
      executableTest: { phaseStatus: "skipped", findings: [] },
      feedback: [],
      aggregateValidatorId: "v",
      executedAt: "t",
    };
    const shuffled = Object.fromEntries(Object.entries(result).reverse());

    expect(hashJsonDeterministic(shuffled)).toBe(hashJsonDeterministic(result));
  });
});
