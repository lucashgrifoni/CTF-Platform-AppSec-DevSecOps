import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

// Every test here starts the CLI, some of them several times, and one start can take over
// a second on a busy CI runner. The default limit of 5 s failed on a slow runner.
vi.setConfig({ testTimeout: 60_000 });

const repoRoot = path.resolve(__dirname, "../../..");
const tsx = path.join(repoRoot, "node_modules", "tsx", "dist", "cli.mjs");
const main = path.join(repoRoot, "cli", "ctf-cli", "src", "main.ts");

/**
 * Hermetic state dir: the CLI resolves state via `APPSEC_CTF_HOME` (see
 * platform/core/src/infrastructure/state/statePaths.ts). Without this the smoke
 * tests read the developer's real `~/.appsec-ctf`, so their result depends on
 * whether that machine happens to have an active profile — the suite then
 * passes locally and fails on a clean CI runner (or vice versa).
 */
let stateDir: string;

type CliResult = { status: number | null; stdout: string; stderr: string };

function runCli(args: string[], env: Record<string, string | undefined> = {}): CliResult {
  /**
   * Hermetic locale, for the same reason `APPSEC_CTF_HOME` is pinned above: the
   * assertions below are written in English, so any ambient `LANG`/`LC_ALL`/`CTF_LANG`
   * inherited from the developer's shell must not be allowed to decide the result.
   * Tests that care about the locale set it explicitly via `env`.
   */
  const base: Record<string, string | undefined> = { ...process.env };
  delete base.LANG;
  delete base.LC_ALL;
  delete base.LANGUAGE;
  delete base.CTF_LANG;

  const merged: Record<string, string | undefined> = {
    ...base,
    APPSEC_CTF_HOME: stateDir,
    NO_COLOR: "1",
    ...env,
  };
  for (const [k, v] of Object.entries(merged)) if (v === undefined) delete merged[k];

  const r = spawnSync(process.execPath, [tsx, main, ...args], {
    cwd: repoRoot,
    encoding: "utf-8",
    env: merged as NodeJS.ProcessEnv,
  });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

beforeAll(() => {
  stateDir = fs.mkdtempSync(path.join(os.tmpdir(), "appsec-ctf-smoke-"));
});

afterAll(() => {
  fs.rmSync(stateDir, { recursive: true, force: true });
});

describe("ctf cli (smoke)", () => {
  it("challenge hint rejects an out-of-range hint as one JSON error", () => {
    const result = runCli(["challenge", "hint", "api-security-01", "4", "--json"]);
    expect(result.status).toBe(2);
    expect(JSON.parse(result.stdout)).toEqual({ ok: false, error: expect.stringMatching(/1.*3/) });
  });

  it("challenge writeup directs a player without a pass to validate first", () => {
    const result = runCli(["challenge", "writeup", "api-security-01", "--json"]);
    expect(result.status).toBe(2);
    expect(JSON.parse(result.stdout)).toEqual({ ok: false, error: expect.stringContaining("ctf challenge validate api-security-01") });
  });

  it("--help lists main commands", () => {
    const r = runCli(["--help"]);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("catalog");
    expect(r.stdout).toContain("matrix");
  });

  it("--version prints the platform version and exits 0", () => {
    const { version } = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf-8")) as { version: string };
    const r = runCli(["--version"]);
    expect(r.status).toBe(0);
    expect(r.stdout.trim()).toBe(version);
  });

  it("--help describes doctor and its alias in English", () => {
    const r = runCli(["--help"]);
    expect(r.stdout).toContain("Local health check");
    expect(r.stdout).toContain("Alias for `doctor`");
    expect(r.stdout).not.toMatch(/pastas|Alias de/);
  });

  it("matrix validate --json", () => {
    const r = runCli(["matrix", "validate", "--json"]);
    expect(r.status).toBe(0);
    const j = JSON.parse(r.stdout) as { ok: boolean; version?: number };
    expect(j.ok).toBe(true);
    expect(j.version).toBeGreaterThanOrEqual(1);
  });

  // Exit-code contract (see docs/CLI_GUIDE.md "Exit codes"):
  //   2 = precondition / user error (missing profile, unknown id, missing file)
  //   1 = operation attempted and failed at runtime
  describe("exit-code contract", () => {
    it("challenge start without an active profile exits 2 with an actionable message", () => {
      // Deliberately runs against a state dir that has no profile yet.
      const emptyHome = fs.mkdtempSync(path.join(os.tmpdir(), "appsec-ctf-noprofile-"));
      try {
        const r = runCli(["challenge", "start", "fix-path-traversal-01"], { APPSEC_CTF_HOME: emptyHome });
        expect(r.status).toBe(2);
        const output = r.stdout + r.stderr;
        expect(output).toMatch(/no active profile/i);
        expect(output).toMatch(/profile set/i);
        expect(output).not.toMatch(/at Object\./);
        expect(output).not.toMatch(/at async /);
      } finally {
        fs.rmSync(emptyHome, { recursive: true, force: true });
      }
    });

    it("report without an active profile exits 2 and writes nothing", () => {
      const emptyHome = fs.mkdtempSync(path.join(os.tmpdir(), "appsec-ctf-noprofile-"));
      try {
        const out = path.join(emptyHome, "report.html");
        const r = runCli(["report", "--out", out], { APPSEC_CTF_HOME: emptyHome });
        expect(r.status).toBe(2);
        expect(r.stderr).toMatch(/no active profile/i);
        expect(fs.existsSync(out)).toBe(false);
      } finally {
        fs.rmSync(emptyHome, { recursive: true, force: true });
      }
    });

    it("profile show without an active profile exits 2 with an actionable message", () => {
      const emptyHome = fs.mkdtempSync(path.join(os.tmpdir(), "appsec-ctf-noprofile-"));
      try {
        const r = runCli(["profile", "show"], { APPSEC_CTF_HOME: emptyHome });
        expect(r.status).toBe(2);
        expect(r.stderr).toMatch(/no active profile/i);
        expect(r.stderr).toMatch(/profile set/i);
        const j = runCli(["--json", "profile", "show"], { APPSEC_CTF_HOME: emptyHome });
        expect(j.status).toBe(2);
        expect(JSON.parse(j.stdout)).toEqual({ ok: false, error: expect.stringMatching(/profile set/) });
      } finally {
        fs.rmSync(emptyHome, { recursive: true, force: true });
      }
    });

    it("challenge show with a non-existent id exits 2 without a stack trace", () => {
      const r = runCli(["challenge", "show", "challenge-that-does-not-exist-xyz-smoke"]);
      expect(r.status).toBe(2);
      const output = r.stdout + r.stderr;
      expect(output).toMatch(/challenge-that-does-not-exist-xyz-smoke|not found/i);
      expect(output).not.toMatch(/at Object\./);
      expect(output).not.toMatch(/at async /);
    });
  });

  /**
   * docs/CLI_GUIDE.md: with `--json`, stdout carries one document, and a failure is
   * `{"ok": false, "error": "<message>"}` "so a script can parse the reason".
   *
   * Regression: the dry-run error path emitted its own document and then fell through to
   * the shared exit helper, which emitted a second one. stdout was neither valid JSON nor
   * valid JSON-lines, so any wrapper piping it into a parser crashed. Only the error path
   * was affected, so it survived happy-path testing.
   */
  describe("--json single document contract", () => {
    it("emits one parseable document when a dry-run bundle is invalid", () => {
      // Its own state dir, taken far enough that the bundle itself is what fails.
      // `--dry-run` now runs the real submit gate, and that gate checks preconditions
      // first, so a challenge that was never started is refused before the bundle is
      // ever parsed — correct, but not the path under test here.
      const home = fs.mkdtempSync(path.join(os.tmpdir(), "appsec-ctf-json-"));
      const bogus = path.join(home, "bogus-bundle.json");
      fs.writeFileSync(bogus, JSON.stringify({ not: "a valid bundle" }), "utf8");
      expect(runCli(["bootstrap"], { APPSEC_CTF_HOME: home }).status).toBe(0);
      expect(runCli(["profile", "set", "JsonTester"], { APPSEC_CTF_HOME: home }).status).toBe(0);
      expect(runCli(["challenge", "start", "fix-path-traversal-01"], { APPSEC_CTF_HOME: home }).status).toBe(0);

      const r = runCli(
        ["--json", "challenge", "submit", "fix-path-traversal-01", "--evidence", bogus, "--dry-run"],
        { APPSEC_CTF_HOME: home },
      );

      expect(r.status).toBe(1);
      const parsed = JSON.parse(r.stdout) as { ok: boolean; error?: string; errors?: string[] };
      expect(parsed.ok).toBe(false);
      // The documented envelope key must be present, not just the per-field detail.
      expect(typeof parsed.error).toBe("string");
      expect(Array.isArray(parsed.errors)).toBe(true);

      fs.rmSync(home, { recursive: true, force: true });
    });

    /**
     * Regression: Commander wrote its own parse errors to stderr and called process.exit
     * itself, so they never reached the CLI's error handler. Under --json that left
     * stdout completely empty for the commonest failure class there is — a typo'd flag,
     * a forgotten required option, an unknown subcommand — while docs/CLI_GUIDE.md
     * promises a document "so a script can parse the reason without scraping stderr".
     */
    it.each([
      [["--json", "catalog", "list", "--bogus"], "unknown option"],
      [["--json", "catalog", "show"], "missing required argument"],
      [["--json", "nosuchcommand"], "unknown command"],
      [["--json", "submission", "validate"], "missing required option"],
      [["--json", "completions", "powershell"], "rejected argument value"],
    ])("emits one parseable document for %j (%s)", (args, _why) => {
      const r = runCli(args as string[]);

      expect(r.stdout.length, "stdout must not be empty").toBeGreaterThan(0);
      const parsed = JSON.parse(r.stdout) as { ok: boolean; error?: string };
      expect(parsed.ok).toBe(false);
      expect(typeof parsed.error).toBe("string");
      expect(parsed.error!.length).toBeGreaterThan(0);
      // Rejected before any work is attempted — docs/CLI_GUIDE.md defines that as 2.
      expect(r.status).toBe(2);
    });

    it("does not treat --help as a failure", () => {
      expect(runCli(["--help"]).status).toBe(0);
      expect(runCli(["catalog", "--help"]).status).toBe(0);
    });

    it("keeps stdout parseable when the nested test runner writes a report", () => {
      // Pointed at a path with no tests so Vitest exits quickly; the point is only that
      // its human report must not land on stdout next to the result document.
      const r = runCli(["--json", "tests", "run", "no/such/path/nothing.test.ts"]);

      const parsed = JSON.parse(r.stdout) as { ok: boolean; exitCode: number };
      expect(typeof parsed.ok).toBe("boolean");
      expect(typeof parsed.exitCode).toBe("number");
    });
  });

  /**
   * Regression: the filter parsers returned `undefined` for any unrecognised value, and
   * `undefined` means "no filter" downstream — so `--severity BOGUS` and `--severity HIGH`
   * silently returned all 120 challenges with exit 0 where `--severity high` returned 40.
   * An operator filtering for critical work was handed the whole catalog.
   */
  describe("catalog filter validation", () => {
    function challengeCount(args: string[]): number {
      const r = runCli(["--json", "catalog", "list", ...args]);
      expect(r.status).toBe(0);
      return (JSON.parse(r.stdout) as { challenges: unknown[] }).challenges.length;
    }

    it("still applies a valid filter", () => {
      const all = challengeCount([]);
      const high = challengeCount(["--severity", "high"]);
      expect(high).toBeGreaterThan(0);
      expect(high).toBeLessThan(all);
    });

    it("accepts every difficulty the catalog uses, expert included", () => {
      const byDifficulty = ["easy", "medium", "advanced", "expert"].map((d) => challengeCount(["--difficulty", d]));
      expect(Math.min(...byDifficulty)).toBeGreaterThan(0);
      expect(byDifficulty.reduce((sum, n) => sum + n, 0)).toBe(challengeCount([]));
    });

    it.each([
      ["--severity", "BOGUS"],
      ["--severity", "HIGH"],
      ["--difficulty", "xyz"],
      ["--status", "bogus"],
    ])("rejects %s %s with exit 2 instead of widening the query", (flag, value) => {
      const r = runCli(["catalog", "list", flag, value]);

      expect(r.status).toBe(2);
      const output = r.stdout + r.stderr;
      expect(output).toContain(flag);
      expect(output).toMatch(/expected one of/i);
      expect(output).not.toMatch(/at Object\./);
    });
  });

  it("expands a leading ~/ in a file path, for shells that pass it as text", () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-home-"));
    try {
      const env = { HOME: home, USERPROFILE: home, APPSEC_CTF_HOME: path.join(home, "state") };
      expect(runCli(["profile", "set", "TildeTester"], env).status).toBe(0);
      expect(runCli(["challenge", "start", "fix-path-traversal-01"], env).status).toBe(0);
      runCli(["challenge", "validate", "fix-path-traversal-01"], env);
      expect(runCli(["submission", "init", "--challenge", "fix-path-traversal-01", "--out", "~/bundles/b.json"], env).status).toBe(0);
      expect(fs.existsSync(path.join(home, "bundles", "b.json"))).toBe(true);
    } finally {
      fs.rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * Locale contract (see docs/CLI_GUIDE.md and README.md): English is the unconditional
   * default and only `CTF_LANG` changes it.
   *
   * Regression guard: the resolver used to fall back to the system `LANG`, so on a
   * `LANG=pt_BR.UTF-8` host the CLI answered in Portuguese to a user who never asked for
   * it, contradicting README/QUICKSTART/STATUS and making this suite's result depend on
   * the developer's shell rather than on the code.
   */
  describe("locale contract", () => {
    /** Runs a command guaranteed to hit a CLI-owned (translated) message. */
    function noProfileOutput(env: Record<string, string | undefined>): string {
      const emptyHome = fs.mkdtempSync(path.join(os.tmpdir(), "appsec-ctf-locale-"));
      try {
        const r = runCli(["challenge", "start", "fix-path-traversal-01"], {
          APPSEC_CTF_HOME: emptyHome,
          ...env,
        });
        expect(r.status).toBe(2);
        return r.stdout + r.stderr;
      } finally {
        fs.rmSync(emptyHome, { recursive: true, force: true });
      }
    }

    it("defaults to English when nothing is set", () => {
      expect(noProfileOutput({})).toMatch(/no active profile/i);
    });

    it("ignores the ambient system locale", () => {
      // The exact configuration that used to flip the CLI to Portuguese.
      const output = noProfileOutput({ LANG: "pt_BR.UTF-8", LC_ALL: "pt_BR.UTF-8" });
      expect(output).toMatch(/no active profile/i);
      expect(output).not.toMatch(/nenhum perfil/i);
    });

    it("still switches to Portuguese on explicit CTF_LANG=pt", () => {
      expect(noProfileOutput({ CTF_LANG: "pt" })).toMatch(/nenhum perfil ativo/i);
    });

    it("CTF_LANG wins over a conflicting system locale", () => {
      expect(noProfileOutput({ CTF_LANG: "pt", LANG: "en_US.UTF-8" })).toMatch(/nenhum perfil ativo/i);
    });
  });

  describe("with an active profile", () => {
    beforeAll(() => {
      const boot = runCli(["bootstrap"]);
      expect(boot.status).toBe(0);
      const prof = runCli(["profile", "set", "SmokeTester"]);
      expect(prof.status).toBe(0);
    });

    it("profile show prints level, XP, missions and badges for a fresh profile", () => {
      const r = runCli(["profile", "show"]);
      expect(r.status).toBe(0);
      expect(r.stdout).toContain("Profile: SmokeTester");
      expect(r.stdout).toContain("Level 1 · Recruit");
      expect(r.stdout).toContain("XP: 0 | 100 XP to Trainee");
      expect(r.stdout).toMatch(/Missions cleared: 0\/\d+/);
      expect(r.stdout).toContain("Badges: 0 unlocked, 18 locked");
    });

    it("report writes one self-contained HTML file and --json describes it", () => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "appsec-ctf-report-"));
      try {
        const out = path.join(dir, "nested", "report.html");
        const r = runCli(["report", "--out", out]);
        expect(r.status).toBe(0);
        expect(r.stdout).toContain("Report written:");
        const html = fs.readFileSync(out, "utf8");
        expect(html).toContain("<title>Progress report · SmokeTester");
        expect(html).toContain("Missions cleared (0)");
        expect(html).toContain("Content-Security-Policy");
        expect(html).not.toMatch(/<script|<link|<img|https?:\/\//i);

        const j = runCli(["--json", "report", "--out", path.join(dir, "again.html")]);
        expect(j.status).toBe(0);
        const doc = JSON.parse(j.stdout) as { ok: boolean; path: string; report: { profile: { displayName: string }; missions: { total: number } } };
        expect(doc.ok).toBe(true);
        expect(doc.path).toBe(path.join(dir, "again.html"));
        expect(doc.report.profile.displayName).toBe("SmokeTester");
        expect(doc.report.missions.total).toBeGreaterThan(0);
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    });

    it("profile show --json emits the PlayerProgression document", () => {
      const r = runCli(["--json", "profile", "show"]);
      expect(r.status).toBe(0);
      const p = JSON.parse(r.stdout) as { displayName: string; xp: number; level: { level: number }; badges: unknown[] };
      expect(p.displayName).toBe("SmokeTester");
      expect(p.xp).toBe(0);
      expect(p.level.level).toBe(1);
      expect(p.badges).toHaveLength(18);
    });

    it("challenge start with a non-existent id exits 1 with a clean message and no stack trace", () => {
      const r = runCli(["challenge", "start", "challenge-that-does-not-exist-xyz-smoke"]);
      expect(r.status).toBe(1);
      const output = r.stdout + r.stderr;
      expect(output).toMatch(/challenge-that-does-not-exist-xyz-smoke|not found/i);
      expect(output).not.toMatch(/at Object\./);
      expect(output).not.toMatch(/at async /);
    });

    it("challenge validate on a challenge never started exits 1 without a stack trace", () => {
      const r = runCli(["challenge", "validate", "challenge-never-started-xyz-smoke"]);
      expect(r.status).toBe(1);
      const output = r.stdout + r.stderr;
      expect(output).not.toMatch(/at Object\./);
      expect(output).not.toMatch(/at async /);
    });

    it("--json emits machine-readable failure on the error path", () => {
      const r = runCli(["--json", "challenge", "show", "challenge-that-does-not-exist-xyz-smoke"]);
      expect(r.status).toBe(2);
      const parsed = JSON.parse(r.stdout) as { ok: boolean; error: string };
      expect(parsed.ok).toBe(false);
      expect(typeof parsed.error).toBe("string");
      expect(parsed.error.length).toBeGreaterThan(0);
    });

    // The top-level handler used to special-case DomainError and dump err.stack
    // for anything else, so a service throwing produced a raw stack trace and,
    // under --json, an empty stdout that no caller could parse.
    it("an unhandled service error still prints a clean message, not a stack trace", () => {
      const r = runCli(["submission", "init", "--challenge", "api-security-01", "--out", path.join(stateDir, "x.json")]);
      expect(r.status).toBe(1);
      const output = r.stdout + r.stderr;
      expect(output).toMatch(/challenge start api-security-01/i);
      expect(output).not.toMatch(/at Object\./);
      expect(output).not.toMatch(/at async /);
      expect(output).not.toMatch(/node_modules/);
    });

    it("an unhandled service error under --json is a single parseable document", () => {
      const r = runCli([
        "--json",
        "submission",
        "init",
        "--challenge",
        "api-security-01",
        "--out",
        path.join(stateDir, "x.json"),
      ]);
      expect(r.status).toBe(1);
      const parsed = JSON.parse(r.stdout) as { ok: boolean; error: string };
      expect(parsed.ok).toBe(false);
      expect(parsed.error).toMatch(/challenge start/i);
    });

    it("challenge submit says when the submission does not count because validation failed", () => {
      const id = "api-security-02";
      expect(runCli(["challenge", "start", id]).status).toBe(0);
      expect(runCli(["challenge", "validate", id]).stdout).toMatch(/fail/i);
      const bundle = path.join(stateDir, "failed-bundle.json");
      expect(runCli(["submission", "init", "--challenge", id, "--out", bundle]).status).toBe(0);

      const r = runCli(["challenge", "submit", id, "--evidence", bundle]);
      expect(r.status).toBe(0);
      expect(r.stdout).toContain("this submission does not count");
      expect(r.stdout).toContain(`ctf challenge validate ${id}`);
      expect(r.stdout).not.toContain("New badge");
    }, 60_000);

    it("challenge submit reports level, XP and new badges after a passing submission", () => {
      const id = "fix-path-traversal-01";
      const start = runCli(["--json", "challenge", "start", id]);
      expect(start.status).toBe(0);
      const { workspacePath } = JSON.parse(start.stdout) as { workspacePath: string };
      fs.copyFileSync(
        path.join(repoRoot, "projects", "challenges", id, "solution", "fixed", "lib", "pathResolver.js"),
        path.join(workspacePath, "lib", "pathResolver.js"),
      );
      expect(runCli(["challenge", "validate", id]).status).toBe(0);
      const bundle = path.join(stateDir, "progression-bundle.json");
      expect(runCli(["submission", "init", "--challenge", id, "--out", bundle]).status).toBe(0);

      const r = runCli(["challenge", "submit", id, "--evidence", bundle]);
      expect(r.status).toBe(0);
      expect(r.stdout).toMatch(/Level \d \w+ \| XP \d+/);
      expect(r.stdout).toContain("New badge: First Blood");
      expect(r.stdout).toContain("New badge: Clean Run");

      const shown = JSON.parse(runCli(["--json", "profile", "show"]).stdout) as { xp: number; missions: { cleared: number } };
      expect(shown.xp).toBeGreaterThan(0);
      expect(shown.missions.cleared).toBe(1);
      // Six CLI processes in a row; the default 5 s is too tight when the suite runs in parallel.
    }, 60_000);
  });

  describe("templates generate destination safety", () => {
    it("rejects an empty --out instead of resolving it to the working directory", () => {
      const r = runCli(["templates", "generate", "--out", "", "--challenge-id", "x", "--project-id", "p", "--title", "t"]);
      expect(r.status).toBe(2);
      expect(r.stdout + r.stderr).toMatch(/--out must not be empty/i);
    });

    it("refuses a destination that already has entries and leaves them untouched", () => {
      const dest = fs.mkdtempSync(path.join(os.tmpdir(), "appsec-ctf-tpl-"));
      const guarded = path.join(dest, "README.md");
      const original = "# Do not clobber me\n";
      fs.writeFileSync(guarded, original, "utf8");
      try {
        const r = runCli([
          "templates",
          "generate",
          "--out",
          dest,
          "--challenge-id",
          "x",
          "--project-id",
          "p",
          "--title",
          "t",
        ]);
        expect(r.status).toBe(1);
        expect(r.stdout + r.stderr).toMatch(/not empty/i);
        expect(fs.readFileSync(guarded, "utf8")).toBe(original);
      } finally {
        fs.rmSync(dest, { recursive: true, force: true });
      }
    });

    it("still writes into an empty destination", () => {
      const dest = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "appsec-ctf-tpl-")), "new-challenge");
      try {
        const r = runCli([
          "templates",
          "generate",
          "--out",
          dest,
          "--challenge-id",
          "my-challenge-01",
          "--project-id",
          "web-monolith-security",
          "--title",
          "My Challenge",
        ]);
        expect(r.status).toBe(0);
        expect(fs.existsSync(path.join(dest, "challenge.json"))).toBe(true);
      } finally {
        fs.rmSync(path.dirname(dest), { recursive: true, force: true });
      }
    });
  });
});
