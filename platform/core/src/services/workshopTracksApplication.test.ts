import { describe, expect, it } from "vitest";

import { WorkshopTracksStateSchema } from "@appsec/contracts";

describe("workshop tracks (contracts)", () => {
  it("valida shape determinística do estado de tracks", () => {
    const s = WorkshopTracksStateSchema.parse({ contractVersion: 1, activeTrackId: null, tracks: [] });
    expect(s.tracks.length).toBe(0);
  });
});

