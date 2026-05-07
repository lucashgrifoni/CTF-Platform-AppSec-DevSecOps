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

main().catch((err: unknown) => {
  if (err instanceof DomainError) {
    console.error(`Error: ${err.message}`);
    if (err.hint) console.error(`Hint: ${err.hint}`);
    process.exit(1);
  }
  if (err instanceof Error) {
    console.error("Unexpected error:", err.stack ?? err.message);
  } else {
    console.error(String(err));
  }
  process.exit(1);
});
