import { Command } from "commander";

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

  attachCli(program);
  await program.parseAsync(process.argv);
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
