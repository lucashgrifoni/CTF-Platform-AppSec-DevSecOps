# pipelines/

CI/CD definitions that are not GitHub Actions.

## `azure/azure-pipelines.yml`

Azure DevOps pipeline for this CTF platform. It is intended to run on your self-hosted Ubuntu/Linux VM through an Azure DevOps agent in the `Default` pool with `Agent.OS -equals Linux`.

The Azure DevOps build definition should point to this exact path:

```text
pipelines/azure/azure-pipelines.yml
```

Do not move or rename the file without updating the pipeline definition in Azure DevOps.

## Ubuntu VM prerequisites

- Azure DevOps self-hosted agent installed, online, and assigned to the `Default` pool.
- Node.js `22+` and npm available on `PATH` for the agent service user.
- Git available on `PATH`.
- Playwright Chromium OS dependencies installed once on the VM. A practical setup command is:

```bash
cd /path/to/clone
npm ci
sudo npx playwright install-deps chromium
```

The pipeline itself downloads the Chromium browser binary with `npm run test:e2e:install` and caches it under `$(Pipeline.Workspace)/.cache/ms-playwright`.

## Pipeline flow

- `quality`: installs root dependencies, validates the challenge catalog, runs quality checks, TypeScript, Vitest, Prettier, Playwright e2e, and informational `npm audit`.
- `package`: installs and tests `gitpage/`, builds the GitHub Pages bundle with `npm run build:gh`, and publishes build/security artifacts.

No service connection, deployment secret, or production environment is used by this pipeline. It is a CI and package-evidence gate only.
