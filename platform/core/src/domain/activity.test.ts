import { describe, expect, it } from "vitest";

import { PlayerActivitySchema, type Badge } from "@appsec/contracts";

import { buildPlayerActivity } from "./activity";

const titles = new Map([
  ["web-plain", "Plain web mission"],
  ["web-hunt", "Hunt web mission"],
]);

function validation(finalDecision: "pass" | "fail", executedAt: string) {
  // Only the fields the activity reads; the rest of a ValidationResult is irrelevant here.
  return { finalDecision, executedAt } as never;
}

function badge(id: Badge["id"], unlocked: boolean, unlockedAt?: string): Badge {
  return { id, name: id === "first-blood" ? "First Blood" : "Flag Hunter", description: "d", unlocked, unlockedAt };
}

describe("buildPlayerActivity", () => {
  it("lists every stored event, newest first, with titles", () => {
    const activity = buildPlayerActivity({
      profileId: "p-1",
      progress: [
        { challengeId: "web-plain", startedAt: "2026-12-01T10:00:00.000Z", lastValidation: validation("fail", "2026-12-01T10:05:00.000Z") },
        {
          challengeId: "web-hunt",
          startedAt: "2026-12-02T09:00:00.000Z",
          lastValidation: validation("pass", "2026-12-02T09:30:00.000Z"),
          huntCapturedAt: "2026-12-02T09:10:00.000Z",
        },
      ],
      completions: [{ challengeId: "web-hunt", bestPoints: 80, bestSubmittedAt: "2026-12-02T09:40:00.000Z" }],
      badges: [badge("first-blood", true, "2026-12-02T09:40:00.000Z"), badge("flag-hunter", false)],
      titles,
    });

    expect(PlayerActivitySchema.parse(activity)).toEqual(activity);
    expect(activity.events.map((e) => `${e.type}:${e.challengeId ?? e.badgeId}`)).toEqual([
      "badge:first-blood",
      "cleared:web-hunt",
      "validated:web-hunt",
      "flag:web-hunt",
      "started:web-hunt",
      "validated:web-plain",
      "started:web-plain",
    ]);
    expect(activity.events[1]).toMatchObject({ title: "Hunt web mission", points: 80 });
    expect(activity.events[2]).toMatchObject({ passed: true });
    expect(activity.events[5]).toMatchObject({ passed: false, title: "Plain web mission" });
  });

  it("leaves out locked badges, zero-point submissions and unreadable timestamps", () => {
    const activity = buildPlayerActivity({
      profileId: "p-1",
      progress: [{ challengeId: "web-plain", startedAt: "not a date" }, { challengeId: "web-hunt" }],
      completions: [{ challengeId: "web-plain", bestPoints: 0, bestSubmittedAt: "2026-12-03T00:00:00.000Z" }],
      badges: [badge("first-blood", true), badge("flag-hunter", false, "2026-12-03T00:00:00.000Z")],
      titles,
    });
    expect(activity.events).toEqual([]);
  });

  it("uses an operation's flag capture time and falls back to the id when the title is unknown", () => {
    const activity = buildPlayerActivity({
      profileId: "p-1",
      progress: [{ challengeId: "glass-bank", operation: { flagCapturedAt: "2026-12-04T00:00:00.000Z" } as never }],
      completions: [],
      badges: [],
      titles,
    });
    expect(activity.events).toEqual([{ type: "flag", at: "2026-12-04T00:00:00.000Z", challengeId: "glass-bank", title: "glass-bank" }]);
  });
});
