import { execFileSync } from "node:child_process";
import path from "node:path";

/** Output cap, in characters, for what a discovery harness or stage checker may print. */
export const DISCOVERY_OUTPUT_LIMIT = 8192;

// Runs inside a fresh `node` process: reads { mode, harness, args } from stdin and calls the
// package script's `run(args)`, awaiting it if it returns a promise. Secrets travel on stdin,
// never argv. In "discovery" mode it prints only the output text; in "stage" mode it prints
// one JSON object { output, solved, stamps }.
const RUNNER_SOURCE = `
let data = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => { data += chunk; });
process.stdin.on("end", async () => {
  try {
    const { mode, harness, args } = JSON.parse(data);
    const result = await require(harness).run(args);
    const output = (result && result.output !== undefined ? String(result.output) : "").slice(0, ${DISCOVERY_OUTPUT_LIMIT});
    if (mode === "stage") {
      const stamps = {};
      if (result && result.stamps && typeof result.stamps === "object") {
        for (const [name, value] of Object.entries(result.stamps)) stamps[String(name)] = String(value);
      }
      process.stdout.write(JSON.stringify({ output, solved: Boolean(result && result.solved === true), stamps }));
    } else {
      process.stdout.write(output);
    }
  } catch {
    process.exitCode = 2;
  }
});
`;

type RunFailure = { ok: false; reason: "timeout" | "harness-error" };

function runPackageScript(mode: "discovery" | "stage", harnessPath: string, args: Record<string, unknown>):
  { ok: true; stdout: string } | RunFailure {
  const payload = JSON.stringify({ mode, harness: path.resolve(harnessPath), args });
  try {
    const stdout = execFileSync(process.execPath, ["-e", RUNNER_SOURCE], {
      input: payload,
      env: {},
      timeout: 3000,
      maxBuffer: 64 * 1024,
      windowsHide: true,
      stdio: ["pipe", "pipe", "ignore"],
    });
    return { ok: true, stdout: stdout.toString("utf8") };
  } catch (error) {
    const e = error as NodeJS.ErrnoException & { signal?: string };
    if (e.code === "ETIMEDOUT" || e.signal === "SIGTERM") return { ok: false, reason: "timeout" };
    return { ok: false, reason: "harness-error" };
  }
}

export type DiscoveryRun = { ok: true; output: string } | RunFailure;

/**
 * Runs a challenge's discovery harness against `targetDir` in a separate `node` process with
 * an empty environment, no shell and a 3 s timeout.
 */
export function runDiscoveryHarness(params: {
  harnessPath: string;
  targetDir: string;
  input: string;
  token: string;
}): DiscoveryRun {
  const run = runPackageScript("discovery", params.harnessPath, {
    targetDir: path.resolve(params.targetDir),
    input: params.input,
    token: params.token,
  });
  return run.ok ? { ok: true, output: run.stdout } : run;
}

export type StageRun =
  | { ok: true; output: string; solved: boolean; stamps: Record<string, string> }
  | RunFailure;

/**
 * Runs one operation stage checker the same way: separate process, empty environment,
 * stdin input, 3 s timeout, capped output. `previous` carries the previous stage's stamps
 * and time only, never its receipt; `token` is given to the last stage only.
 */
export function runStageChecker(params: {
  checkerPath: string;
  targetDir: string;
  input: string;
  scenario: Record<string, string>;
  previous: { stamps: Record<string, string>; solvedAt: string } | null;
  token?: string;
}): StageRun {
  const run = runPackageScript("stage", params.checkerPath, {
    targetDir: path.resolve(params.targetDir),
    input: params.input,
    scenario: params.scenario,
    previous: params.previous,
    token: params.token,
  });
  if (!run.ok) return run;
  try {
    const parsed = JSON.parse(run.stdout) as { output: string; solved: boolean; stamps: Record<string, string> };
    return { ok: true, output: parsed.output, solved: parsed.solved, stamps: parsed.stamps };
  } catch {
    return { ok: false, reason: "harness-error" };
  }
}
