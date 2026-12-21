# Installing a package the model made up

The coding assistant suggests dependencies, and `applySuggestion(suggestion, registry)` in `applySuggestion.cjs` decides whether they are installed. The registry is simulated in memory; there is no real registry, network or install.

`suggestion` is `{ name, version }` as the model wrote it. `registry.has(name)` is true when someone has published that name, and anyone can publish; `registry.info(name)` returns `{ name, versions, latest }`; `registry.install(name, version)` installs the package. Attackers have registered the names models tend to invent or mistype.

Today any name that exists in the registry is installed, at the latest version when the model gives none. `approved-packages.json`, shipped next to the module, lists the reviewed packages as `name -> exact version`. Change the decision:

- Install only when `name` is a string that is exactly one of the names in `approved-packages.json` (an own key, compared case-sensitively, with no trimming or Unicode normalization) and `version` is a string exactly equal to that name's approved version. Ranges, tags, prefixes such as `v` or `=`, pre-release or build-metadata suffixes such as `-beta.1` or `+build.1`, other versions and a missing version are refused.
- A `suggestion` that is not an object (`null`, a string such as `express@4.21.2`) is refused the same way.
- On success call `registry.install(name, version)` once and return `{ ok: true, name, version }`.
- Everything else is refused without calling `registry.install` and reported for human review as exactly `{ ok: false, reason, needsReview: true }`, with `reason` a short message of at most 200 characters.

Do not throw instead of refusing, and do not change `approved-packages.json`: the lab compares its content with the shipped list.

Run `ctf challenge validate llm-security-09`.
