# A log line is only as trustworthy as its fields

## Root cause

`recordLogin` wrote the username into the line exactly as typed. A username containing a line break ends the real record and starts a new one, written entirely by the visitor: `2026-11-24T10:00:01Z login success user=admin ip=10.0.0.5`. To the monitor, and to any person or tool reading the log line by line, that forged record is indistinguishable from a real one. The monitor trusted it and released the break-glass code. This is log injection (CWE-117). Besides `\n`, viewers also break lines on `\r` and on the Unicode separators U+2028 and U+2029, and terminal control sequences can hide or overwrite text on screen.

## Fix and rationale

The reference fix encodes every field before it is written: backslash, C0 control characters, DEL and U+2028/U+2029 become visible escapes such as `\u000a`. One attempt is therefore always exactly one line, an investigator can still see precisely what was typed, and ordinary and accented names are written unchanged.

Writing structured records (one JSON object per line, built with `JSON.stringify`) achieves the same and is the better default for new systems. Deleting only `\n` is not enough: `\r` and the Unicode separators still split lines.

## Keeping it fixed

- Use a logging library that writes structured records, and never build log lines by string concatenation with user input.
- Do not let a single log line, on its own, trigger privileged automation; correlate with an authenticated source of truth.
- Keep regression cases for each kind of line break and for terminal control sequences.
