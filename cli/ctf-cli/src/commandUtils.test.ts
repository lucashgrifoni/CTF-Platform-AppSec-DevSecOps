import { describe, expect, it } from "vitest";

import { argvAfterSubcommands } from "./commandUtils";

describe("argvAfterSubcommands", () => {
  it("extracts arguments after a consecutive sequence", () => {
    const prev = process.argv;
    process.argv = ["node", "main.ts", "tests", "run", "shared/contracts"];
    expect(argvAfterSubcommands(["tests", "run"])).toEqual(["shared/contracts"]);
    process.argv = prev;
  });

  it("removes leading -- separator", () => {
    const prev = process.argv;
    process.argv = ["node", "main.ts", "tests", "run", "--", "--grep", "x"];
    expect(argvAfterSubcommands(["tests", "run"])).toEqual(["--grep", "x"]);
    process.argv = prev;
  });
});
