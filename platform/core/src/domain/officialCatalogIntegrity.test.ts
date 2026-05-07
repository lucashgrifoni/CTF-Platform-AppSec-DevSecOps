import fs from "node:fs/promises";

import { describe, expect, it } from "vitest";

import { parseMasterChallengeMatrix, type MasterChallengeMatrix } from "@appsec/contracts";

import { getMasterMatrixPath } from "../infrastructure/repo/repoPaths";

function countBy<T extends string>(items: T[]): Record<string, number> {
  return items.reduce<Record<string, number>>((acc, v) => {
    acc[v] = (acc[v] ?? 0) + 1;
    return acc;
  }, {});
}

describe("official catalog integrity", () => {
  it("has 10 projects and 120 challenges (12 per project)", async () => {
    const raw = JSON.parse(await fs.readFile(getMasterMatrixPath(), "utf8")) as unknown;
    const m: MasterChallengeMatrix = parseMasterChallengeMatrix(raw);
    expect(m.projects.length).toBe(10);
    expect(m.challenges.length).toBe(120);

    for (const p of m.projects) {
      expect(p.challengeIds.length).toBe(12);
      const ch = m.challenges.filter((c) => c.projectId === p.id);
      expect(ch.length).toBe(12);
    }
  });

  it("difficulty/severity distribution per project follows baseline (5/4/3 and 2/4/4/2)", async () => {
    const raw = JSON.parse(await fs.readFile(getMasterMatrixPath(), "utf8")) as unknown;
    const m = parseMasterChallengeMatrix(raw);

    for (const p of m.projects) {
      const ch = m.challenges.filter((c) => c.projectId === p.id);
      const diff = countBy(ch.map((c) => c.difficulty));
      const sev = countBy(ch.map((c) => c.severity));
      expect(diff.easy ?? 0).toBe(5);
      expect(diff.medium ?? 0).toBe(4);
      expect(diff.advanced ?? 0).toBe(3);
      expect(sev.low ?? 0).toBe(2);
      expect(sev.medium ?? 0).toBe(4);
      expect(sev.high ?? 0).toBe(4);
      expect(sev.critical ?? 0).toBe(2);
    }
  });
});

