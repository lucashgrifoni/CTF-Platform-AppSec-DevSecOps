# Keep the host out of shell syntax

## Root cause

`diagnose` builds one string, `ping -c 1 <host>`, and hands it to `shell.exec`, which parses it like `sh -c`. To a shell, `;`, `&&`, `|`, line breaks, `$(...)` and backticks start or feed other programs. Whatever the visitor typed after the host therefore ran as more commands with the server's account: reading files, listing directories, anything the account can do. This is OS command injection (CWE-78).

## Fix and rationale

The reference fix does two things:

- it calls `shell.execFile("ping", ["-c", "1", host])`. One program, one argument list: the host reaches ping as a single argument and is never parsed as shell syntax. In Node the same split exists between `child_process.exec` and `execFile`/`spawn` without `shell: true`;
- it accepts only a hostname or a dotted IPv4 address, and answers anything else with a plain message. The format check also stops values that ping itself would read as options, such as a host starting with `-`.

Escaping characters by hand is not an equivalent fix: the list of special characters depends on the shell, and missing one is enough.

## Keeping it fixed

- Keep regression cases for each separator and substitution form, plus the legitimate hostname and IPv4 cases so a fix that refuses everything fails.
- Flag `exec`, `execSync` and `spawn(..., { shell: true })` with variable input in code review or static analysis.
- Run the service with an account that can read only what it needs, so a future mistake reaches less.
