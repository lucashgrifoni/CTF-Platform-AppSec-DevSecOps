import type { Command } from "commander";

import { fmt } from "./format.js";

function rootOf(cmd: Command): Command {
  let c: Command = cmd;
  while (c.parent) c = c.parent;
  return c;
}

export function wantsJsonOutput(cmd: Command): boolean {
  return Boolean((rootOf(cmd).opts() as { json?: boolean }).json);
}

function isVerboseMode(cmd: Command): boolean {
  return process.env.CTF_DEBUG === "1" || Boolean((rootOf(cmd).opts() as { verbose?: boolean }).verbose);
}

/** Terminates the process; `never` type for TypeScript narrowing. */
export function cliExitFail(cmd: Command, message: string, exitCode = 2): never {
  if (wantsJsonOutput(cmd)) console.log(JSON.stringify({ ok: false, error: message }));
  else console.error(message);
  process.exit(exitCode);
}

export type CliWriter = {
  /** Full object (indented JSON) when --json; otherwise writes nothing. */
  emitJson: (data: unknown) => void;
  /** Human text line (ignored with --json). */
  line: (...args: unknown[]) => void;
  /** Debug: only emits with --verbose or CTF_DEBUG=1, never in --json mode. */
  debug: (msg: string) => void;
  /** Error: with --json goes to stdout as JSON; without --json, plain stderr text. */
  fail: (message: string, exitCode?: number) => never;
};

export function createWriter(cmd: Command): CliWriter {
  const json = wantsJsonOutput(cmd);
  const verbose = isVerboseMode(cmd);

  /**
   * docs/CLI_GUIDE.md promises that `--json` puts a single parseable document on stdout,
   * and cli.smoke.test.ts pins that for the error path. A command that emitted its own
   * failure document and then fell through to `fail` printed two, leaving stdout that
   * JSON.parse rejects with "Unexpected non-whitespace character after JSON". Once a
   * document has gone out, `fail` stays quiet and only sets the exit code — the document
   * already carried `ok: false`.
   */
  let emitted = false;

  const fail = (message: string, exitCode = 2): never => {
    if (json) {
      if (!emitted) console.log(JSON.stringify({ ok: false, error: message }));
    } else {
      console.error(message);
    }
    process.exit(exitCode);
  };
  return {
    emitJson(data: unknown) {
      if (!json) return;
      console.log(JSON.stringify(data, null, 2));
      emitted = true;
    },
    line(...args: unknown[]) {
      if (!json) console.log(...args);
    },
    debug(msg: string) {
      if (verbose && !json) console.debug(fmt.muted(`[debug] ${msg}`));
    },
    fail,
  };
}
