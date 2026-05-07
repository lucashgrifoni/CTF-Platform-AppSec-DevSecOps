# Fix Path Traversal (Fix-it)

Defensive objective:

- Prevent user-controlled inputs from making the code access files outside a base directory.

The file `lib/pathResolver.js` contains a vulnerable implementation.

## What you must do

1. Identify why `path.join(baseDir, userPath)` allows escaping the base directory.
2. Rewrite the function to resolve the path safely (for example, using `path.resolve`).
3. Ensure the resolved path is still inside `baseDir` before allowing access.

## Reference code (lab target)

- Related target project: `projects/lab-targets/path-traversal-lab-v1/` (read-only scenario; does not replace the fix in `starter/`).

## How to validate

- Use the CLI to start and validate the challenge.
- Validation in the foundation uses static code inspection (lab-only).

