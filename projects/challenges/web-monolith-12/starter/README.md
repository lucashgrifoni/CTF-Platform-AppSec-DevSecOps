# Patch the vulnerable dependencies, all the way down

The dependency scan of `lab-forum` reports:

- `lodash` 4.17.15: CVE-2020-8203 (prototype pollution, fixed in 4.17.19) and CVE-2021-23337 (command injection in `template`, fixed in 4.17.21). The forum uses `_.template` for email notifications;
- `minimist` 0.0.8, pulled in by `mkdirp` 0.5.1: CVE-2021-44906 (prototype pollution, fixed in 1.2.6).

The project's `package.json` and `package-lock.json` are kept here as `package.lab.json` and `package-lock.lab.json`, so the repository's own dependency scanning does not report these deliberately old versions. Edit both (the lockfile is v3, with a `packages` map) so that:

- `lodash` is declared and installed at 4.17.21;
- `mkdirp` moves to 0.5.6, and an `overrides` entry pins `minimist` to 1.2.8 so no dependent can bring an old one back;
- the lockfile's installed versions match `package.json`;
- `express` stays on 5.2.1.

In a real project `npm install` rewrites the lockfile for you. Here you edit both files, and the lab reads them as text.

Validate your workspace with `ctf challenge validate web-monolith-12`.
