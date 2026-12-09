# A dependency gate that can actually fail

`dependencies.yml` is the GitHub Actions workflow that audits npm dependencies. It has been green for a year, including the week a high-severity advisory hit a direct dependency. Look at how the audit step runs.

Edit `dependencies.yml` so that:

- the audit step fails the job when it finds a problem: no `|| true`, no `exit 0`, no `continue-on-error`;
- advisories of severity **high** or above fail (`--audit-level=high`; ignoring dev-only packages with `--omit=dev` is fine);
- the workflow also runs on `pull_request`, so problems are caught before merge;
- it still runs on pushes to `main`, after `npm ci`.

The lab reads the workflow as YAML: nothing runs.

Validate your workspace with `ctf challenge validate cicd-security-03`.
