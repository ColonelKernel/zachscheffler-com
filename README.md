# zachscheffler.com

The personal site of **Zach Scheffler**, live at
**[zachscheffler.com](https://zachscheffler.com)**. It is aimed at
transportation policy and data roles: transit fares, rider access, and
performance.

The home page is four sections: the headline, two pieces of selected work, a
short About, and contact links. Each piece of selected work gives the decision
it bears on, the role, the evidence, the finding and its limit, and says why
where one of those cannot be shown. The first, the
World Transit Atlas, links to a case page with the comparison table, its
inputs, a script that reproduces it, and its limits.

The music pages, the browser instruments and the software project pages are
still here at their own addresses. They are out of the navigation and are
reached from one sentence in About.

## What's here

Twenty routes. The first three are the ones a hiring reader is sent to.

| Route | What it is |
| --- | --- |
| [`/`](https://zachscheffler.com/) | Home: headline, selected work, About, contact |
| [`/projects/transit-atlas`](https://zachscheffler.com/projects/transit-atlas) | World Transit Atlas case page — 2025 rail boardings as a share of 2019 for 24 US systems, the finding that did not survive, inputs, how to reproduce, limits |
| [`/cv`](https://zachscheffler.com/cv) | CV, linking the PDF emitted at build time |
| [`/projects`](https://zachscheffler.com/projects) | Index of the software projects |
| [`/projects/catalog-intelligence`](https://zachscheffler.com/projects/catalog-intelligence) | Case study — the catalog dashboard's methods and their known limits |
| [`/projects/session-state`](https://zachscheffler.com/projects/session-state) | Case study — one schema across four DAWs, with partial observability |
| [`/projects/autoharm`](https://zachscheffler.com/projects/autoharm) | Case study — Markov blend plus ONNX models, playing live MIDI |
| [`/projects/audio-agents`](https://zachscheffler.com/projects/audio-agents) | Project page — agent control of audio software: inspect, validate, apply, keep a route back |
| [`/projects/tonnetzmetro`](https://zachscheffler.com/projects/tonnetzmetro) | Project page — a sample library and old DAW projects as a metro map over harmonic space |
| [`/projects/groove-prediction`](https://zachscheffler.com/projects/groove-prediction) | Project page — one TypeScript engine generating drum grooves for the browser and Max for Live |
| [`/projects/ableton-tools`](https://zachscheffler.com/projects/ableton-tools) | Project page — a family of reviewable Ableton Live extensions |
| [`/projects/jsfx-forge`](https://zachscheffler.com/projects/jsfx-forge) | Project page — engineering JSFX effects into AU, VST3 and CLAP plugins |
| [`/projects/portfolio-engineering`](https://zachscheffler.com/projects/portfolio-engineering) | Engineering note on this site: route metadata, bundle budget, accessibility checks |
| [`/music-analytics`](https://zachscheffler.com/music-analytics) | Catalog-intelligence dashboard (demonstration dataset from public Spotify popularity data) |
| [`/work`](https://zachscheffler.com/work) | Music & video: the Global Pulse EP, session recordings, Streetcar Scandal |
| [`/tools`](https://zachscheffler.com/tools) | Index of the interconnected music tools |
| [`/tools/rhythm`](https://zachscheffler.com/tools/rhythm) | Rhythm Engine — world-rhythm atlas, browser, and step sequencer in sync |
| [`/tools/harmony`](https://zachscheffler.com/tools/harmony) | Harmony Lab — modes, chord progressions, metronome, theory references |
| [`/tools/circle`](https://zachscheffler.com/tools/circle) | Interactive circle of fifths, connected to the shared music state |
| [`/tools/tonnetz`](https://zachscheffler.com/tools/tonnetz) | Interactive Tonnetz for exploring harmonic space |

`/groove-atlas`, `/groove-intelligence` and `/tools/map` are retired. Each
redirects permanently to `/tools/rhythm`.

## Architecture

**Two sites, one repo.** `main` holds a separate research dossier
(research.zachscheffler.com); this portfolio lives on — and deploys from — the
**`portfolio/rebuild`** branch. See [`DEPLOY.md`](DEPLOY.md) for the full
runbook. ⚠️ The Netlify production branch is `portfolio/rebuild`, **not**
`main`.

**SPA with build-time head stamping.** [`src/app/routeMeta.ts`](src/app/routeMeta.ts)
is the single source of truth for every route's path, title, and description —
the router, the runtime `<RouteHead>`, the sitemap, and the tests all read it.
At build time, [`build/stampRouteHeadsPlugin.ts`](build/stampRouteHeadsPlugin.ts)
emits a flat, fully-stamped HTML shell per route (title, description, canonical,
Open Graph) plus a real `404.html`, so crawlers and social scrapers that never
execute JavaScript still see correct per-route metadata, and unknown URLs return
an honest HTTP 404.

**Shared music state.** The tools run on a single global transport and
`AudioContext` — pick a rhythm on the map and the sequencer follows, set a tempo
anywhere and it holds everywhere.

**Content as data.** Work credits, CV entries, and project metadata live in
typed content modules (`src/content/`) with guardrail tests — e.g. the CV can
never ship a phone number, and the sitemap can never drift from the route table.
The headline, the navigation, the selected work and the atlas figures each have
one module (`positioning.ts`, `siteNav.ts`, `evidence.ts`, `atlasFacts.ts`).
`claimRules.ts` holds the claims the site must never make, and tests check them
against both the source and the rendered pages.

## Stack

React 19 · Vite 7 · TypeScript · Tailwind (shadcn/Radix) · Web Audio ·
Leaflet · Recharts · Supabase (edge functions behind two analytics tabs) ·
Vitest · Playwright · GitHub Actions

## Quality gates

Every commit on the production branch passes, locally and in CI
([`.github/workflows/ci.yml`](.github/workflows/ci.yml)):

- `npm run typecheck` — strict TypeScript, app + node configs
- `npm run lint` — ESLint at **zero warnings**
- `npm run test` — unit suite (Vitest)
- `npm run budget` — homepage initial JS graph ≤ **150 KB gzip**, with heavy
  libraries banned from the entry chunk
- `npm run e2e` — Playwright suite against a production build
- `npm run lighthouse` — Lighthouse CI with an **accessibility floor of 1.0**
  across all twenty routes

## Local development

```bash
npm ci
npm run dev        # dev server on :8080
npm run test       # unit tests
npm run e2e        # builds + serves + runs the Playwright suite
npm run budget     # bundle-size gate
```

`VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` are optional locally.
Only `/music-analytics` reads them: without them its Acquisition and AI
Insights tabs fail to mount and show an error in their place. Every other page
works.

## Credits

Fonts: DM Sans and Space Grotesk, self-hosted under the
[SIL Open Font License](public/fonts/LICENSE.md). Each rhythm in the Rhythm
Engine lists its sources. Basemap tiles © Esri — Esri, HERE, Garmin,
© OpenStreetMap contributors. Rail boardings on the transit atlas page come
from the Federal Transit Administration's National Transit Database, which is
in the public domain.

## License

The **code** is [MIT](LICENSE) — reuse it freely.

The **written content is not**: the case studies, the CV text and biography,
the images, and the music and recording credits are © 2026 Zach Scheffler, all
rights reserved. A personal site is largely a piece of writing about one
person, and licensing that permissively would be a different act from sharing
the components that render it. [NOTICE.md](NOTICE.md) lists exactly what falls
on each side, along with the third-party datasets that carry their own terms.
