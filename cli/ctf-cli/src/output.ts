import type { Command } from "commander";

function rootOf(cmd: Command): Command {
  let c: Command = cmd;
  while (c.parent) c = c.parent;
  return c;
}

export function wantsJsonOutput(cmd: Command): boolean {
  return Boolean((rootOf(cmd).opts() as { json?: boolean }).json);
}

/** Termina o processo; tipo `never` para estreitamento pelo TypeScript. */
export function cliExitFail(cmd: Command, message: string, exitCode = 2): never {
  if (wantsJsonOutput(cmd)) console.log(JSON.stringify({ ok: false, error: message }));
  else console.error(message);
  process.exit(exitCode);
}

export type CliWriter = {
  /** Objeto completo (JSON indentado) quando --json; caso contrário não escreve. */
  emitJson: (data: unknown) => void;
  /** Linha de texto humano (ignorado com --json). */
  line: (...args: unknown[]) => void;
  /** Erro: com --json vai para stdout como JSON; sem --json stderr texto. */
  fail: (message: string, exitCode?: number) => never;
};

export function createWriter(cmd: Command): CliWriter {
  const json = wantsJsonOutput(cmd);
  const fail = (message: string, exitCode = 2): never => {
    if (json) console.log(JSON.stringify({ ok: false, error: message }));
    else console.error(message);
    process.exit(exitCode);
  };
  return {
    emitJson(data: unknown) {
      if (json) console.log(JSON.stringify(data, null, 2));
    },
    line(...args: unknown[]) {
      if (!json) console.log(...args);
    },
    fail,
  };
}
