import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { DISCOVERY_OUTPUT_LIMIT, runDiscoveryHarness } from "./discoveryRunner";

let dir: string;
const token = "CTF{" + "a".repeat(32) + "}";
const harness = (source: string) => {
  const file = path.join(dir, "harness.js");
  fs.writeFileSync(file, source);
  return file;
};

beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-discovery-runner-")); });
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

it("passes input, target and token to the harness and returns only its output", () => {
  const file = harness("exports.run = ({ targetDir, input, token }) => ({ output: [require('node:path').basename(targetDir), input, token].join('|') });");
  const result = runDiscoveryHarness({ harnessPath: file, targetDir: path.join(dir, "starter"), input: "hello", token });
  expect(result).toEqual({ ok: true, output: `starter|hello|${token}` });
});

it("runs with an empty environment", () => {
  process.env.CTF_RUNNER_PROBE = "parent-only";
  try {
    const file = harness("exports.run = () => ({ output: String(Object.keys(process.env).filter(k => k.startsWith('CTF_')).length) });");
    expect(runDiscoveryHarness({ harnessPath: file, targetDir: dir, input: "", token })).toEqual({ ok: true, output: "0" });
  } finally {
    delete process.env.CTF_RUNNER_PROBE;
  }
});

it("caps the output", () => {
  const file = harness("exports.run = () => ({ output: 'x'.repeat(50000) });");
  const result = runDiscoveryHarness({ harnessPath: file, targetDir: dir, input: "", token });
  expect(result.ok && result.output.length).toBe(DISCOVERY_OUTPUT_LIMIT);
});

it("reports a harness that throws without echoing its error", () => {
  const file = harness(`exports.run = ({ token }) => { throw new Error("boom " + token); };`);
  expect(runDiscoveryHarness({ harnessPath: file, targetDir: dir, input: "", token })).toEqual({ ok: false, reason: "harness-error" });
});

it("stops a harness that never returns", () => {
  const file = harness("exports.run = () => { for (;;) {} };");
  expect(runDiscoveryHarness({ harnessPath: file, targetDir: dir, input: "", token })).toEqual({ ok: false, reason: "timeout" });
}, 10000);
