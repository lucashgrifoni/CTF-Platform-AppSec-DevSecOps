import os from "node:os";
import path from "node:path";
import fs from "node:fs/promises";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  workshopTrackActivate,
  workshopTrackCreate,
  workshopTrackGetActive,
  workshopTrackList,
} from "./workshopTracksApplication";

/**
 * This file previously asserted only that an empty WorkshopTracksState parses,
 * without importing workshopTracksApplication at all — so none of its four
 * exported functions had coverage despite the filename.
 */
describe("workshopTracksApplication", () => {
  let stateHome: string;
  let prevHome: string | undefined;

  beforeEach(async () => {
    prevHome = process.env.APPSEC_CTF_HOME;
    stateHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-tracks-"));
    process.env.APPSEC_CTF_HOME = stateHome;
  });

  afterEach(async () => {
    if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
    else process.env.APPSEC_CTF_HOME = prevHome;
    await fs.rm(stateHome, { recursive: true, force: true });
  });

  it("starts with no tracks and no active track", async () => {
    expect(await workshopTrackList()).toEqual([]);
    expect(await workshopTrackGetActive()).toEqual({ activeTrackId: null, track: null });
  });

  it("creates a track and persists it across calls", async () => {
    const created = await workshopTrackCreate({
      trackId: "web-track",
      title: "Web Security",
      filter: { projectId: "web-monolith-security", challengeIds: [], technicalTagsAny: [] },
    });

    expect(created.trackId).toBe("web-track");
    expect(created.title).toBe("Web Security");
    expect(created.createdAt).toBe(created.updatedAt);

    const listed = await workshopTrackList();
    expect(listed.map((t) => t.trackId)).toEqual(["web-track"]);
    // The schema fills challengeIds/technicalTagsAny with defaults; what has to
    // survive the round trip is the filter the caller actually supplied.
    expect(listed[0]?.filter.projectId).toBe("web-monolith-security");
  });

  it("refuses a duplicate trackId", async () => {
    await workshopTrackCreate({ trackId: "dup-track", title: "First", filter: { challengeIds: [], technicalTagsAny: [] } });
    await expect(workshopTrackCreate({ trackId: "dup-track", title: "Second", filter: { challengeIds: [], technicalTagsAny: [] } })).rejects.toThrow(
      /already exists/i,
    );
    // The failed create must not have replaced the original.
    const listed = await workshopTrackList();
    expect(listed).toHaveLength(1);
    expect(listed[0]?.title).toBe("First");
  });

  it("lists tracks sorted by trackId regardless of insertion order", async () => {
    await workshopTrackCreate({ trackId: "zulu", title: "Z", filter: { challengeIds: [], technicalTagsAny: [] } });
    await workshopTrackCreate({ trackId: "alpha", title: "A", filter: { challengeIds: [], technicalTagsAny: [] } });
    await workshopTrackCreate({ trackId: "mike", title: "M", filter: { challengeIds: [], technicalTagsAny: [] } });

    expect((await workshopTrackList()).map((t) => t.trackId)).toEqual(["alpha", "mike", "zulu"]);
  });

  it("activates an existing track and reports it as active", async () => {
    await workshopTrackCreate({ trackId: "track-one", title: "One", filter: { challengeIds: [], technicalTagsAny: [] } });
    await workshopTrackCreate({ trackId: "track-two", title: "Two", filter: { challengeIds: [], technicalTagsAny: [] } });

    const activated = await workshopTrackActivate({ trackId: "track-two" });
    expect(activated.trackId).toBe("track-two");

    const active = await workshopTrackGetActive();
    expect(active.activeTrackId).toBe("track-two");
    expect(active.track?.title).toBe("Two");
  });

  it("refuses to activate a track that does not exist and leaves the active one untouched", async () => {
    await workshopTrackCreate({ trackId: "real", title: "Real", filter: { challengeIds: [], technicalTagsAny: [] } });
    await workshopTrackActivate({ trackId: "real" });

    await expect(workshopTrackActivate({ trackId: "ghost" })).rejects.toThrow(/not found/i);
    expect((await workshopTrackGetActive()).activeTrackId).toBe("real");
  });
});
