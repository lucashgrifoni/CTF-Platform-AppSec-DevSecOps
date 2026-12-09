# A detection rule with tests

The detection team keeps rules as code. `rule.json` is meant to catch attackers using `certutil.exe` to download payloads, a common "living off the land" technique. It alerts on any command line containing `certutil`, so it fires hundreds of times a day on admins checking file hashes, and the SOC muted it.

The lab engine evaluates `detection.all`: every condition must hold, matching is case-insensitive, and each condition has a `field` and one of `contains`, `containsAny` (a list), `endswith` or `equals`.

Rewrite the rule so it detects:

- `certutil -urlcache -split -f http://...` and the `/urlcache` form, in any letter case;
- the `-verifyctl` download variant;

and stays quiet on `certutil -hashfile`, `certutil -store` and other programs whose arguments merely mention certutil. Keep `id`, `title`, `level` and `logsource`.

Validate your workspace with `ctf challenge validate observability-12`.
