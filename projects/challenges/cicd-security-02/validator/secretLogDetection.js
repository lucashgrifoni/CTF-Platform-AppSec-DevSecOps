/**
 * Shared detection for cicd-security-02.
 *
 * Both graders for this challenge (validator/validator.js and lab-tests/run.js) used to
 * carry the same two-line rule:
 *
 *     if (/secrets\./i.test(raw) && /echo/i.test(raw)) { ...finding... }
 *
 * Those are two independent substring tests over the whole file, so they are true
 * together for reasons that have nothing to do with each other. Two consequences, both
 * reproduced through the CLI:
 *
 *   - False positive. The starter ships the comment `# Insecure (educational): do not log
 *     secrets.` — which contains "secrets." — and the harmless line `echo "Starting
 *     build..."`. A participant who performed exactly the documented remediation (drop to
 *     least privilege, delete the secret echo) was still failed with a *critical*
 *     `secret-in-logs`, and nothing in the README hinted that the blocker was the
 *     starter's own comment.
 *
 *   - False negative. `echo "TOKEN=${{ github.token }}"` contains no "secrets.", so
 *     swapping that one expression and changing nothing else passed with full marks. That
 *     is the same GitHub token going to the same build log — the platform was actively
 *     teaching that `github.token` is safe to print.
 *
 * The rule now looks for a secret-bearing expression and a log sink on the same logical
 * line, after comments have been removed.
 *
 * Known limit, deliberately not covered: a secret copied into an intermediate variable in
 * one step and printed in another is real-world dataflow, beyond what a single-file
 * exercise grader should claim. This detects the direct leak the challenge teaches.
 */

/** Removes YAML `#` comments without being fooled by a `#` inside a quoted string. */
function stripComments(line) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === "#" && !inSingle && !inDouble) return line.slice(0, i);
  }
  return line;
}

/**
 * Comment-free logical lines: shell continuations are joined so a secret and its `echo`
 * split across a `\` still count as one line.
 */
function logicalLines(raw) {
  const out = [];
  let pending = "";
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = stripComments(rawLine);
    if (/\\\s*$/.test(line)) {
      pending += `${line.replace(/\\\s*$/, "")} `;
      continue;
    }
    out.push(pending + line);
    pending = "";
  }
  if (pending) out.push(pending);
  return out;
}

/** Expressions that carry a credential. `github.token` is the same token as `secrets.GITHUB_TOKEN`. */
const SECRET_EXPRESSIONS = [
  /\$\{\{\s*secrets\.[A-Za-z_][A-Za-z0-9_-]*\s*\}\}/i,
  /\$\{\{\s*github\.token\s*\}\}/i,
  /\$\{?\w*(?:TOKEN|SECRET|PASSWORD|PASSWD|API[_-]?KEY|CREDENTIAL)\w*\}?/i,
];

/** Anything that puts its argument in the build log. */
const LOG_SINK = /(^|[\s;|&(])(echo|printf|print|console\.log|write-host|write-output|tee|cat)([\s(]|$)/i;

function findSecretLogLeaks(raw) {
  const leaks = [];
  logicalLines(raw).forEach((line, index) => {
    if (!LOG_SINK.test(line)) return;
    const matched = SECRET_EXPRESSIONS.find((re) => re.test(line));
    if (!matched) return;
    leaks.push({ line: index + 1, text: line.trim() });
  });
  return leaks;
}

/** `permissions: write-all` / `contents: write`, ignoring commented-out examples. */
function findExcessivePermissions(raw) {
  return logicalLines(raw).some(
    (line) => /permissions:\s*write-all/i.test(line) || /contents:\s*write\b/i.test(line),
  );
}

module.exports = { findSecretLogLeaks, findExcessivePermissions, logicalLines, stripComments };
