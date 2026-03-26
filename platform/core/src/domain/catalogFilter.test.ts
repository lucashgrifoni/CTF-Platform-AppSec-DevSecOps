import { describe, expect, it } from "vitest";

import type { ChallengeManifest } from "@appsec/contracts";

import { filterChallengeManifests } from "./catalogFilter";

const sample: ChallengeManifest[] = [
  {
    id: "c-a-01",
    projectId: "p1",
    title: "A",
    category: "appsec",
    difficulty: "easy",
    severity: "high",
    status: "published",
    technicalTags: ["x"],
    learningObjectives: [],
    validationType: "static_analysis",
    validator: { entry: "v.js", validatorId: "v" },
  },
  {
    id: "c-b-01",
    projectId: "p1",
    title: "B",
    category: "appsec",
    difficulty: "medium",
    severity: "low",
    status: "draft",
    technicalTags: ["y"],
    learningObjectives: [],
    validationType: "static_analysis",
    validator: { entry: "v.js", validatorId: "v" },
  },
];

describe("filterChallengeManifests", () => {
  it("ordena por id e filtra por severidade", () => {
    const r = filterChallengeManifests(sample, { severity: "high" });
    expect(r.map((c) => c.id)).toEqual(["c-a-01"]);
  });

  it("filtra tags com OR", () => {
    const r = filterChallengeManifests(sample, { technicalTagsAny: ["y"] });
    expect(r.map((c) => c.id)).toEqual(["c-b-01"]);
  });
});
