# Make dependency installs reproducible

A classroom build uses a local policy to decide whether an install or lockfile update may proceed. Edit `update-policy.json`. Builds need a committed lockfile that matches the manifest. Lockfile updates also need review. Both a reproducible build and a reviewed, synchronized update must still work.

The two switches enable builds and updates independently. For builds, `lockfileMode` can be `optional` (resolve freely), `required` (require a committed lockfile), or `frozen` (also require a manifest match). For updates, `reviewMode` can be `optional` or `required`. Updates use the same lockfile check as builds. The lab evaluates fictional change records offline.

Validate your workspace with `ctf challenge validate supply-chain-01`.
