# Self-hosted fonts

The amber-on-ink UI uses four typefaces. They are served by the localhost UI itself, so
the browser never requests anything outside `127.0.0.1`.

| Folder | File | Role | Source |
|---|---|---|---|
| `press-start-2p/` | `PressStart2P-Regular.woff2` | titles only | `github.com/google/fonts`, `ofl/pressstart2p` |
| `silkscreen/` | `Silkscreen-Regular.woff2` | labels, buttons, tabs | `github.com/google/fonts`, `ofl/silkscreen` |
| `vt323/` | `VT323-Regular.woff2` | terminal output, scores, numbers | `github.com/google/fonts`, `ofl/vt323` |
| `jetbrains-mono/` | `JetBrainsMono-Variable.woff2` | reading text, 15px or more | `github.com/google/fonts`, `ofl/jetbrainsmono` (`JetBrainsMono[wght].ttf`) |

Each folder holds the family's `OFL.txt`, the SIL Open Font License 1.1 it is released
under. The WOFF2 files are the TTF releases converted with fontTools, with no subsetting
and no other change, so every glyph and the font names are the original ones (Press
Start 2P has a Reserved Font Name, which a format conversion does not touch).

To update a font, take the TTF from the same Google Fonts folder and convert it the same
way:

```python
from fontTools.ttLib import TTFont

font = TTFont("PressStart2P-Regular.ttf")
font.flavor = "woff2"
font.save("PressStart2P-Regular.woff2")
```

Then check with `npm run ui` that the four `.woff2` requests return 200 from
`127.0.0.1`. The e2e spec `e2e/ui-localhost.spec.ts` asserts that no request leaves
localhost.
