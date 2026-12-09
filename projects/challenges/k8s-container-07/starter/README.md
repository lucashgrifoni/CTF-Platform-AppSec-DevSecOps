# Database password as a file, not an environment variable

`billing-api` reads its database password from the `billing-secrets` Secret. That Secret holds two keys: `db-password` and `admin-token` (used only by an operator script, never by the API).

`deployment.yaml` copies `db-password` into an environment variable and imports the whole Secret with `envFrom`, so the admin token also lands in the API's environment, where crash reports, debug endpoints and child processes can see it.

Edit `deployment.yaml` so that:

- no secret value is placed in the environment of any container;
- only the `db-password` key is mounted, as a read-only file whose mode allows only the owner to read it;
- the API learns where the file is through `DB_PASSWORD_FILE` (the application already supports this variable).

Keep the image, port and replicas. The lab reads the manifest locally: no cluster is needed.

Validate your workspace with `ctf challenge validate k8s-container-07`.
