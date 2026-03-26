import { describe, expect, it } from "vitest";

import { argvAfterSubcommands } from "./commandUtils";

describe("argvAfterSubcommands", () => {
  it("extrai argumentos após sequência consecutiva", () => {
    const prev = process.argv;
    process.argv = ["node", "main.ts", "tests", "run", "shared/contracts"];
    expect(argvAfterSubcommands(["tests", "run"])).toEqual(["shared/contracts"]);
    process.argv = prev;
  });

  it("remove separador -- inicial", () => {
    const prev = process.argv;
    process.argv = ["node", "main.ts", "tests", "run", "--", "--grep", "x"];
    expect(argvAfterSubcommands(["tests", "run"])).toEqual(["--grep", "x"]);
    process.argv = prev;
  });
});
