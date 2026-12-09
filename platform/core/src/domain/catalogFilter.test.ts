import { describe, expect, it } from "vitest";

import type { ChallengeManifest } from "@appsec/contracts";

import { filterChallengeManifests, filterProjectsByChallengeFilter } from "./catalogFilter";

const sample: ChallengeManifest[] = [
  {
    id: "c-a-01",
    projectId: "p1",
    title: "A",
    category: "appsec",
    difficulty: "easy",
    severity: "high",
    status: "published",
    format: "concept",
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
    format: "concept",
    technicalTags: ["y"],
    learningObjectives: [],
    validationType: "static_analysis",
    validator: { entry: "v.js", validatorId: "v" },
  },
];

describe("filterChallengeManifests", () => {
  it("sorts by id and filters by severity", () => {
    const r = filterChallengeManifests(sample, { severity: "high" });
    expect(r.map((c) => c.id)).toEqual(["c-a-01"]);
  });

  it("filters tags with OR", () => {
    const r = filterChallengeManifests(sample, { technicalTagsAny: ["y"] });
    expect(r.map((c) => c.id)).toEqual(["c-b-01"]);
  });
});

describe("filterProjectsByChallengeFilter", () => {
  it("keeps the catalog matrix order instead of sorting by id", () => {
    const projects = [
      { id: "web", challengeIds: ["c-a-01"] },
      { id: "ai", challengeIds: ["c-b-01"] },
      { id: "empty", challengeIds: ["c-z-01"] },
    ] as unknown as Parameters<typeof filterProjectsByChallengeFilter>[0];
    const out = filterProjectsByChallengeFilter(projects, sample);
    expect(out.map((p) => p.id)).toEqual(["web", "ai"]);
  });
});
