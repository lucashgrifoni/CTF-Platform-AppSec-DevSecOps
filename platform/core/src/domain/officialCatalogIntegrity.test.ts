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

// The original catalog is a fixed base of 12 challenges per project, numbered -01 to -12.
// Challenges added later are extras numbered from -13 onwards, and must be playable missions.
function sequence(id: string): number {
  return Number(/-(\d+)$/.exec(id)?.[1] ?? Number.NaN);
}
const isBase = (id: string) => sequence(id) >= 1 && sequence(id) <= 12;

async function loadMatrix(): Promise<MasterChallengeMatrix> {
  const raw = JSON.parse(await fs.readFile(getMasterMatrixPath(), "utf8")) as unknown;
  return parseMasterChallengeMatrix(raw);
}

describe("official catalog integrity", () => {
  it("retains 10 original projects and a base of 120 challenges (12 per project)", async () => {
    const m = await loadMatrix();
    const original = m.projects.filter(p => p.id !== "expert-operations");
    expect(original.length).toBe(10);
    expect(m.projects.filter(p => p.id === "expert-operations")).toHaveLength(1);
    expect(m.challenges.filter((c) => c.projectId !== "expert-operations" && isBase(c.id)).length).toBe(120);

    for (const p of m.projects) {
      const ch = m.challenges.filter((c) => c.projectId === p.id);
      if (p.id === "expert-operations") {
        for (const c of ch) {
          expect(c.format).toBe("operation");
          expect(c.difficulty).toBe("expert");
        }
      } else {
        expect(ch.filter((c) => isBase(c.id)).length).toBe(12);
      }
      expect([...p.challengeIds].sort()).toEqual(ch.map((c) => c.id).sort());
    }
  });

  it("base difficulty/severity distribution per project follows baseline (5/4/3 and 2/4/4/2)", async () => {
    const m = await loadMatrix();

    for (const p of m.projects.filter(project => project.id !== "expert-operations")) {
      const ch = m.challenges.filter((c) => c.projectId === p.id && isBase(c.id));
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

  it("numbers extra challenges from 13 without gaps, and makes every extra a mission", async () => {
    const m = await loadMatrix();

    for (const p of m.projects.filter(project => project.id !== "expert-operations")) {
      const extras = m.challenges.filter((c) => c.projectId === p.id && !isBase(c.id));
      expect(extras.map((c) => sequence(c.id)).sort((a, b) => a - b)).toEqual(extras.map((_, i) => 13 + i));
      for (const c of extras) expect(c.format).toBe("mission");
    }
  });
});
