import { Command } from "commander";

import { DomainError } from "./errors.js";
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
  program.option("--verbose", "Saída detalhada para debugging (equivalente a CTF_DEBUG=1)", false);
  program.configureHelp({
    sortSubcommands: true,
    subcommandTerm: (cmd) => cmd.name(),
  });
  program.addHelpText(
    "after",
    "\n" +
      "Variável APPSEC_CTF_HOME: directório de estado (opcional).\n" +
      "Variável CTF_DEBUG=1: activar output detalhado (equivalente a --verbose).\n" +
      "Variável NO_COLOR=1: desactivar cor na saída.\n" +
      "Documentação: docs/CLI_GUIDE.md · QUICKSTART.md\n",
  );
  program.showHelpAfterError(true);

  attachCli(program);
  await program.parseAsync(process.argv);
}

main().catch((err: unknown) => {
  if (err instanceof DomainError) {
    console.error(`Erro: ${err.message}`);
    if (err.hint) console.error(`Dica: ${err.hint}`);
    process.exit(1);
  }
  if (err instanceof Error) {
    console.error("Erro inesperado:", err.stack ?? err.message);
  } else {
    console.error(String(err));
  }
  process.exit(1);
});
