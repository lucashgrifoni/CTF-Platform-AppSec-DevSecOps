import { Command, CommanderError } from "commander";
import fs from "node:fs";
import path from "node:path";

import { DomainError } from "./errors.js";
import { attachCli } from "./registerCli";

async function main() {
  const program = new Command();
  program
    .name("ctf")
    .description(
      "AppSec & DevSecOps CTF Platform — operational core (lab-only, local-first).\n" +
        "All commands delegate to @appsec/platform-core services (no domain rules embedded in the CLI).",
    );
  // The CLI reports the monorepo version, the same one the localhost UI health endpoint returns.
  const { version } = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, "../../../package.json"), "utf-8"),
  ) as { version: string };
  program.version(version, "-V, --version", "Print the platform version");
  program.option("--json", "Emit structured JSON data (useful for scripts)", false);
  program.option("--verbose", "Detailed output for debugging (equivalent to CTF_DEBUG=1)", false);
  program.configureHelp({
    sortSubcommands: true,
    subcommandTerm: (cmd) => cmd.name(),
  });
  program.addHelpText(
    "after",
    "\n" +
      "APPSEC_CTF_HOME variable: state directory (optional).\n" +
      "CTF_DEBUG=1 variable: enable detailed output (equivalent to --verbose).\n" +
      "NO_COLOR=1 variable: disable color in output.\n" +
      "Documentation: docs/CLI_GUIDE.md · QUICKSTART.md\n",
  );
  program.showHelpAfterError(true);

  /**
   * Commander otherwise writes its own error to stderr and calls `process.exit` itself,
   * so an argument-parse failure never reached the handler below. Under `--json` that
   * left stdout completely empty for the commonest failure class there is — a typo'd
   * flag, a forgotten required option, an unknown subcommand — while
   * docs/CLI_GUIDE.md promises a `{"ok": false, "error": "..."}` document "so a script
   * can parse the reason without scraping stderr". Every other failure path already
   * honoured that; only the parse path did not.
   */
  attachCli(program);

  program.exitOverride();
  // After attachCli, so the whole registered tree is covered — a missing required option
  // is rejected by the subcommand, not by the root.
  for (const sub of allCommands(program)) sub.exitOverride();

  await program.parseAsync(process.argv);
}

/** Every command in the tree, so `exitOverride` applies to subcommand parsing too. */
function allCommands(root: Command): Command[] {
  const out: Command[] = [];
  const walk = (cmd: Command) => {
    for (const child of cmd.commands) {
      out.push(child);
      walk(child);
    }
  };
  walk(root);
  return out;
}

/**
 * Last-resort handler. It previously special-cased DomainError and dumped
 * `err.stack` for everything else, so any plain Error escaping a command — a
 * service throwing, a ZodError — printed a raw stack trace with absolute paths,
 * and under `--json` wrote nothing at all to stdout, leaving a caller that
 * followed the documented contract with an empty string to parse.
 *
 * The contract is in docs/CLI_GUIDE.md: a failure prints an actionable message,
 * never a stack trace, and with `--json` emits {"ok": false, "error": "..."} on
 * stdout. The stack is still available behind --verbose / CTF_DEBUG=1.
 */
main().catch((err: unknown) => {
  const wantsJson = process.argv.includes("--json");
  const verbose = process.argv.includes("--verbose") || process.env.CTF_DEBUG === "1";

  if (err instanceof CommanderError) {
    // `--help` and `--version` terminate through the same channel and are not failures.
    if (err.exitCode === 0) process.exit(0);
    // Commander has already written the message and the usage block to stderr, so human
    // mode needs nothing more; `--json` still needs its document on stdout.
    if (wantsJson) console.log(JSON.stringify({ ok: false, error: err.message }));
    // A malformed invocation is rejected before any work is attempted, which is exactly
    // what docs/CLI_GUIDE.md defines exit 2 to mean. This used to be 1, inconsistent with
    // the rejections the CLI raises itself (unknown catalog id, invalid --severity).
    process.exit(2);
  }

  let message: string;
  let hint: string | undefined;
  if (err instanceof DomainError) {
    message = err.message;
    hint = err.hint;
  } else if (err instanceof Error) {
    message = err.message;
  } else {
    message = String(err);
  }

  if (wantsJson) {
    console.log(JSON.stringify(hint ? { ok: false, error: message, hint } : { ok: false, error: message }));
  } else {
    console.error(`Error: ${message}`);
    if (hint) console.error(`Hint: ${hint}`);
  }

  if (verbose && err instanceof Error && err.stack) console.error(err.stack);
  process.exit(1);
});
