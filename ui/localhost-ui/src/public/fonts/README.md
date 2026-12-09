# TODO: add the self-hosted font files

The amber-on-ink UI uses four typefaces. The files are **not in the repository yet**:
they could not be fetched from a trusted source when the visual identity landed, so the
UI currently renders every role in a local monospace fallback (see `--font-*` in
`../tokens.css`). Nothing is requested from the internet either way.

Add these files, each family in its own folder next to its licence:

| Folder | Files to add | Licence file | Role |
|---|---|---|---|
| `press-start-2p/` | `PressStart2P-Regular.woff2` | `OFL.txt` (SIL Open Font License 1.1) | titles only |
| `silkscreen/` | `Silkscreen-Regular.woff2` | `OFL.txt` (SIL Open Font License 1.1) | labels, buttons, tabs |
| `vt323/` | `VT323-Regular.woff2` | `OFL.txt` (SIL Open Font License 1.1) | terminal output, scores, numbers |
| `jetbrains-mono/` | `JetBrainsMono-Regular.woff2`, `JetBrainsMono-Bold.woff2` | `OFL.txt` (SIL Open Font License 1.1) | reading text, 15px or more |

Take them only from the projects' own releases or the Google Fonts repository
(`github.com/google/fonts`, folder `ofl/<family>`) or the JetBrains Mono release on
`github.com/JetBrains/JetBrainsMono`. Convert TTF to WOFF2 locally if a release ships TTF
only. Do not use third-party mirrors.

Then, in `fonts.css`, uncomment the `url(...)` line of each `@font-face` rule. Until a
file exists, its `url(...)` line must stay commented: a missing file would make every
page load request it and log a 404.

Check after adding them: `npm run ui`, open the browser network panel, and confirm the
four `.woff2` requests return 200 from `127.0.0.1` and that no request leaves localhost
(the e2e spec `e2e/ui-localhost.spec.ts` asserts the second part).
