# path-traversal-lab-v1

**Lab** code illustrating the path traversal anti-pattern (use of user input after `path.resolve` without prefix verification).

## Usage

- Reference reading when solving the [`fix-path-traversal-01`](../../challenges/fix-path-traversal-01/) challenge.
- Do not expose on the public network; do not reuse as a product base.

## Files

- `src/readUserFile.js` — minimal example of the vulnerable pattern (for comparison with the fix in the challenge package).
