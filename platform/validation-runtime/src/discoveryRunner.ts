import { execFileSync } from "node:child_process";
import path from "node:path";

/** Output cap, in characters, for what a discovery harness may print. */
export const DISCOVERY_OUTPUT_LIMIT = 8192;

// Runs inside a fresh `node` process: reads { harness, targetDir, input, token } from stdin,
// calls the package harness and prints only its output. The token travels on stdin, never argv.
const RUNNER_SOURCE = `
let data = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => { data += chunk; });
process.stdin.on("end", () => {
  try {
    const { harness, targetDir, input, token } = JSON.parse(data);
    const result = require(harness).run({ targetDir, input, token });
    const output = result && result.output !== undefined ? String(result.output) : "";
    process.stdout.write(output.slice(0, ${DISCOVERY_OUTPUT_LIMIT}));
  } catch {
    process.exitCode = 2;
  }
});
`;

export type DiscoveryRun =
  | { ok: true; output: string }
  | { ok: false; reason: "timeout" | "harness-error" };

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
  const payload = JSON.stringify({
    harness: path.resolve(params.harnessPath),
    targetDir: path.resolve(params.targetDir),
    input: params.input,
    token: params.token,
  });
  try {
    const stdout = execFileSync(process.execPath, ["-e", RUNNER_SOURCE], {
      input: payload,
      env: {},
      timeout: 3000,
      maxBuffer: 64 * 1024,
      windowsHide: true,
      stdio: ["pipe", "pipe", "ignore"],
    });
    return { ok: true, output: stdout.toString("utf8") };
  } catch (error) {
    const e = error as NodeJS.ErrnoException & { signal?: string };
    if (e.code === "ETIMEDOUT" || e.signal === "SIGTERM") return { ok: false, reason: "timeout" };
    return { ok: false, reason: "harness-error" };
  }
}
