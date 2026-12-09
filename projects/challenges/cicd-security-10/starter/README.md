# Active scans run against a throwaway copy

`dast.json` configures the dynamic scan in the shop's pipeline. It runs a full active scan, which submits forms and tries injections, against the **production** shop, logged in as a production admin. Last week it created hundreds of fake orders and triggered the fraud team. It also never fails the build.

Edit `dast.json` so that:

- `target` is the app started in the pipeline: `http://localhost:8080`, from an `environment.image` built from this commit (`${{ github.sha }}`) with `environment.seedData`;
- the scanner logs in with a test account (not an `admin@` address) whose password comes from a test secret (no `PROD` in its name);
- `/logout` and `/admin/delete-all` are excluded;
- `High` and `Medium` alerts fail the job, and the scan is limited to at most 60 minutes.

Keep it an authenticated active scan. The lab reads the configuration.

Validate your workspace with `ctf challenge validate cicd-security-10`.
