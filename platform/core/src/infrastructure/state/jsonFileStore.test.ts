import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { CorruptStateFileError, jsonFileStore } from "./jsonFileStore";

let dir: string;

beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-store-"));
});

afterEach(async () => {
  await fs.rm(dir, { recursive: true, force: true });
});

describe("jsonFileStore.readJsonFile", () => {
  it("returns null for a file that does not exist", async () => {
    expect(await jsonFileStore.readJsonFile(path.join(dir, "absent.json"))).toBeNull();
  });

  it("round-trips a written document", async () => {
    const file = path.join(dir, "round-trip.json");
    await jsonFileStore.writeJsonAtomic(file, { hello: "world", n: 1 });
    expect(await jsonFileStore.readJsonFile(file)).toEqual({ hello: "world", n: 1 });
  });

  /**
   * Regression: a corrupt state file surfaced `JSON.parse`'s own SyntaxError
   * ("Unexpected token 'N', ... is not valid JSON"), which names neither the offending
   * file nor a way out. docs/CLI_GUIDE.md promises that a non-zero exit always prints an
   * actionable message, and with several state files in play the user could not tell
   * which one to repair.
   */
  describe("corrupt file", () => {
    async function readCorrupt(contents: string): Promise<CorruptStateFileError> {
      const file = path.join(dir, "profiles.json");
      await fs.writeFile(file, contents, "utf8");
      try {
        await jsonFileStore.readJsonFile(file);
      } catch (e: unknown) {
        return e as CorruptStateFileError;
      }
      throw new Error("expected readJsonFile to throw");
    }

    it("names the offending file and how to recover", async () => {
      const err = await readCorrupt("NOT JSON {{{");

      expect(err).toBeInstanceOf(CorruptStateFileError);
      expect(err.filePath).toBe(path.join(dir, "profiles.json"));
      expect(err.message).toContain("profiles.json");
      expect(err.message).toMatch(/not valid JSON/i);
      expect(err.message).toMatch(/delete it/i);
      expect(err.message).toMatch(/ctf doctor/);
    });

    it("treats a truncated document as corrupt rather than empty", async () => {
      // The realistic failure: a write interrupted part-way leaves valid-looking head.
      const err = await readCorrupt('[{"profileId":"p-1","displayNam');
      expect(err).toBeInstanceOf(CorruptStateFileError);
      expect(err.message).toContain("profiles.json");
    });

    it("treats a zero-byte file as corrupt rather than silently empty", async () => {
      const err = await readCorrupt("");
      expect(err).toBeInstanceOf(CorruptStateFileError);
    });
  });
});
