# Release notes template

Every GitHub Release of this project uses the same layout, so readers can compare versions at a glance. Copy the block below, fill it from the `CHANGELOG.md` section of the version, and keep the order of the sections.

```markdown
## AppSec & DevSecOps CTF Platform vX.Y.Z

This [patch/minor/major] release [central change in one or two sentences], [practical impact for players, instructors or contributors].

---

### Highlights

- [The three to six changes a user notices first]

### Improvements

- [Supporting changes: CLI, UI, docs, CI, tests, dependencies]

### Fixes

- [Only when the release fixes concrete bugs]

### Breaking Changes

- [Only when users must change something: required versions, removed features, changed defaults or formats]

### Migration

- [Only with Breaking Changes: what to run or change to move from the previous version]

### Notes

- [Release type and line, for example "Major release, first of the 4.x line"]
- [Breaking changes, or "No breaking changes"]
- [Scope: the platform is lab-only and runs on localhost; any limits worth knowing]

---

**License:** MIT.
```

## Rules

- The release name is `AppSec & DevSecOps CTF Platform vX.Y.Z`, and the tag is `vX.Y.Z`.
- Write in English, in plain technical language. No emojis and no marketing adjectives.
- Highlights, Improvements and Notes are always present. Fixes, Breaking Changes and Migration appear only when they have content.
- Use backticks for commands, file paths, config keys and package names.
- Claim only what the `CHANGELOG.md` entry supports, and say when something was later removed or replaced.
- End with the license line and nothing after it.
