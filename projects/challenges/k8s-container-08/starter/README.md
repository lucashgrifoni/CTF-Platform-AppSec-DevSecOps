# A container that cannot rewrite itself

The `docs-site` nginx container serves static documentation. If anyone finds a way to write files inside it (a vulnerable module, an upload bug), today they could deface the site, change the nginx configuration or drop a binary, because the whole root filesystem is writable.

Edit `deployment.yaml` so the root filesystem is read-only, while nginx can still write where it needs to:

- `/tmp`;
- `/var/cache/nginx`;
- `/var/run` (pid file).

Use pod-local volumes for those paths. The image, port and other settings stay as they are. The lab evaluates writable paths locally from the manifest.

Validate your workspace with `ctf challenge validate k8s-container-08`.
