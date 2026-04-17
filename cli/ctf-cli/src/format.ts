import chalk from "chalk";

const enabled = process.env.NO_COLOR === undefined && !!process.stdout.isTTY;

function c(fn: (s: string) => string, s: string): string {
  return enabled ? fn(s) : s;
}

export const fmt = {
  success: (s: string) => c(chalk.green, s),
  fail: (s: string) => c(chalk.red, s),
  warn: (s: string) => c(chalk.yellow, s),
  info: (s: string) => c(chalk.cyan, s),
  muted: (s: string) => c(chalk.gray, s),
  bold: (s: string) => c(chalk.bold, s),

  id: (s: string) => c(chalk.bold.white, s),
  path: (s: string) => c(chalk.underline.blue, s),
  points: (n: number) => c(chalk.bold.yellow, String(n)),

  severity: (s: string): string => {
    if (!enabled) return s;
    switch (s.toLowerCase()) {
      case "critical":
        return chalk.bold.red(s);
      case "high":
        return chalk.red(s);
      case "medium":
        return chalk.yellow(s);
      case "low":
        return chalk.gray(s);
      default:
        return s;
    }
  },

  difficulty: (s: string): string => {
    if (!enabled) return s;
    switch (s.toLowerCase()) {
      case "advanced":
        return chalk.magenta(s);
      case "medium":
        return chalk.yellow(s);
      case "easy":
        return chalk.green(s);
      default:
        return s;
    }
  },

  decision: (s: string): string => {
    if (!enabled) return s === "pass" ? "✓ pass" : "✗ fail";
    return s === "pass" ? chalk.bold.green("✓ pass") : chalk.bold.red("✗ fail");
  },

  separator: (len = 60) => c(chalk.gray, "─".repeat(len)),

  prefix: {
    ok: () => c(chalk.green, "[OK]   "),
    fail: () => c(chalk.red, "[FAIL] "),
    skip: () => c(chalk.gray, "[SKIP] "),
    error: () => c(chalk.yellow, "[ERR]  "),
    run: () => c(chalk.cyan, "[RUN]  "),
  },
};
