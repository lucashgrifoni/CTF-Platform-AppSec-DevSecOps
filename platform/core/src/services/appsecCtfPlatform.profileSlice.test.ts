import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { bootstrapLab, createOrActivateProfile, getActiveProfile } from "./appsecCtfPlatform";

describe("appsecCtfPlatform profile slice", () => {
  it("preserves create-profile and activate-current-profile semantics", async () => {
    const prevHome = process.env.APPSEC_CTF_HOME;
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-profile-"));
    process.env.APPSEC_CTF_HOME = tempHome;
    try {
      await bootstrapLab();

      const created = await createOrActivateProfile({ displayName: "  Profile One  " });
      expect(created.displayName).toBe("Profile One");

      const active = await getActiveProfile();
      expect(active?.profileId).toBe(created.profileId);
      expect(active?.displayName).toBe("Profile One");
    } finally {
      // Assigning `undefined` to a process.env property stores the STRING
      // "undefined", which would make getStateDir() resolve to <cwd>/undefined.
      if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
      else process.env.APPSEC_CTF_HOME = prevHome;
      await fs.rm(tempHome, { recursive: true, force: true }).catch(() => undefined);
    }
  });
});
