import { Command } from "commander";

import { attachCli } from "./registerCli";

async function main() {
  const program = new Command();
  program
    .name("ctf")
    .description(
      "AppSec & DevSecOps CTF Platform — núcleo operacional (lab-only, local-first).\n" +
        "Todos os comandos delegam em serviços de @appsec/platform-core (sem regras de domínio embutidas na CLI).",
    );
  program.option("--json", "Emitir dados estruturados em JSON (útil para scripts)", false);
  program.configureHelp({
    sortSubcommands: true,
    subcommandTerm: (cmd) => cmd.name(),
  });
  program.addHelpText(
    "after",
    "\n" +
      "Variável APPSEC_CTF_HOME: directório de estado (opcional).\n" +
      "Documentação: docs/CLI_GUIDE.md · QUICKSTART.md\n",
  );
  program.showHelpAfterError(true);

  attachCli(program);
  await program.parseAsync(process.argv);
}

main().catch((err: unknown) => {
  if (err instanceof Error) {
    console.error(err.stack ?? err.message);
  } else {
    console.error(String(err));
  }
  process.exit(1);
});
