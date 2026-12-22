import fs from "node:fs/promises";
import path from "node:path";

import { Command } from "commander";

import { getActiveProfile, getPlayerReport } from "@appsec/platform-core";

import { userPath } from "../commandUtils";
import { cliExitFail, createWriter } from "../output";
import { msg } from "../messages/index.js";

export function registerReport(parent: Command) {
  parent
    .command("report")
    .description("Write the active profile's progress report as one self-contained HTML file (print it to save as PDF)")
    .option("--out <file>", "HTML file to write", userPath, "ctf-report.html")
    .action(async function (this: Command, opts: { out: string }) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      const { report, html } = await getPlayerReport({ profileId: profile.profileId });
      const out = path.resolve(opts.out);
      await fs.mkdir(path.dirname(out), { recursive: true });
      await fs.writeFile(out, html, "utf8");
      w.emitJson({ ok: true, path: out, report });
      w.line(msg.REPORT_WRITTEN(out));
      w.line(msg.REPORT_HINT);
    });
}
