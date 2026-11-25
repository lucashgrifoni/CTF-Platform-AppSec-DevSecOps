# GitPage — CTF Platform (AppSec & DevSecOps)

Premium static showcase for the **CTF Platform — AppSec & DevSecOps** project on **GitHub Pages**. All code for this site lives **only** inside this folder (`gitpage/`). **Site copy is in English.**

## Overview

High-impact landing page with:

- AppSec / DevSecOps visual identity (official palette, technical typography, refined motion).
- Full sections: hero with a lightweight 3D scene (WebGL), capabilities, flow, differentiators, tracks, architecture, local execution, impact, and final CTA.
- **Accessibility**: skip link, `prefers-reduced-motion` (Framer + static fallback without heavy WebGL), careful contrast.
- **Performance**: code-splitting for the 3D scene (`React.lazy` + `Suspense`), capped Canvas `dpr`, static Vite build.

## Stack

| Layer  | Technology |
|--------|------------|
| Build  | [Vite](https://vitejs.dev/) 5 |
| UI     | [React](https://react.dev/) 18 + TypeScript |
| Style  | [Tailwind CSS](https://tailwindcss.com/) 3 |
| Motion | [Framer Motion](https://www.framer.com/motion/) |
| 3D     | [Three.js](https://threejs.org/) + [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber) + [@react-three/drei](https://github.com/pmndrs/drei) |
| Icons  | [Lucide React](https://lucide.dev/) |

## Requirements

- Node.js 22+ (matches `engines` in `gitpage/package.json` and the CI workflows)
- npm (or pnpm/yarn with adjusted commands)

### Windows paths containing `&`

If the project folder’s absolute path contains `&`, generated `.cmd` shims under `node_modules/.bin` may fail to resolve the directory. This `package.json` therefore invokes **Vite** and **TypeScript** via `node .../bin/...` directly, avoiding the issue without moving the repository.

## Run locally

```bash
cd gitpage
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Production build

```bash
npm run build
```

Output in `gitpage/dist/`. Preview the built artifact locally:

```bash
npm run preview
```

## Publish on GitHub Pages

### 1. Set the repository URL

Edit `src/content/copy.ts` and set `repoUrl` to your public main repository URL (and any other links you need).

### 2. Base path (project site)

For a **project** GitHub Pages site (`https://<user>.github.io/<repo>/`), Vite needs the correct asset prefix.

**Option A — build flag** (recommended):

```bash
npm run build -- --base /YOUR-REPO-NAME/
```

**Option B — dedicated script**

Update the path in `package.json` under `build:gh`, then run:

```bash
npm run build:gh
```

### 3. Publish `dist/`

Common flows:

- **`peaceiris/actions-gh-pages`** or similar: have the workflow publish `gitpage/dist` to the `gh-pages` branch (or `docs` + folder, per your setup).
- **Manual deploy**: copy `gitpage/dist` to the root of the `gh-pages` branch of the site repository.

> If the GitHub repository is only this showcase, you can publish `dist/` at the root of `main` with Pages set to `/ (root)`.

### 4. Verify

After deploy, confirm CSS/JS load (404s on assets usually mean a wrong `base`).

## Project structure

```
gitpage/
├── public/                 # favicon & static assets at site root
├── src/
│   ├── content/copy.ts     # copy, lists, links (single content source)
│   ├── components/
│   │   ├── effects/        # background grid, hero 3D scene
│   │   ├── layout/         # navbar, footer
│   │   ├── sections/       # page sections
│   │   └── ui/             # reusable shells (e.g. SectionShell)
│   ├── hooks/              # native prefers-reduced-motion
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── tailwind.config.js      # color tokens / fonts / shadows
├── vite.config.ts
├── package.json
└── README.md
```

## Visual and technical decisions

- **Palette**: `#0c124c` (deep), `#d5d8dd` (mist), `#08b98b` (accent), `#5a6876` (steel), `#7c8394` (slate) — defined in `tailwind.config.js` and reused in Three.js materials where needed.
- **Typography**: Outfit (UI) + JetBrains Mono (technical labels), loaded in `index.html`.
- **Glassmorphism**: low-opacity borders + `backdrop-blur` only where readability stays strong.
- **Motion**: `whileInView` with `viewport.once` to avoid costly re-animations; light stagger on lists.
- **3D**: minimal scene (wireframe icosahedron + orbits) to keep bundle and GPU usage bounded; skipped when `prefers-reduced-motion: reduce` (static fallback).

## Animation and performance

- The hero **does not load** the Three.js bundle when `prefers-reduced-motion` is enabled.
- `Canvas` uses `dpr={[1, 1.75]}` to cap pixel ratio on 4K displays.
- Avoid growing geometry/post-processing without measuring with Lighthouse and real devices.

## License / credits

Copy describes the CTF Platform project; adjust `copy.ts` for real releases and links.
