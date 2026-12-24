# Home Page Redesign — Implementation Plan

Source: `HelixEd & BioBrawl Home Page Redesign-project.zip` (exported design canvas, 8 artboards).
Date: 2026-12-02. Status: **draft, pending answers to the open questions at the bottom.**

## What the zip contains

| Artboard | Role |
|---|---|
| `HelixEd-Redesign.dc.html` | **Target** for helix-ed.org home (v3, "karyotype hero") |
| `BioBrawl-Draft.dc.html` (v1) | BioBrawl candidate: light page, dark hero, Cinzel/Cormorant display type |
| `BioBrawl-Classic-Dark.dc.html` (v2) | BioBrawl candidate: all-dark, Montserrat only, adds countdown + school marquee |
| `BioBrawl-Glow.dc.html` (v3) | = v1 + animated blurred-gradient background (CSS only, ~10 lines of diff) |
| `Icons.dc.html` | Icon set options A–E; redesign uses **E** (Phosphor Duotone, "meaningful motion") |
| `Helix-D.dc.html` | Karyotype hero on its own (already folded into HelixEd-Redesign) |
| `Main.dc.html`, `BioBrawl-Home.dc.html` | Snapshots of the *current* sites — reference only, nothing to build |

Designs are React-runtime mockups (`<x-dc>` templates + inline styles). They are a **visual spec, not code to copy**: every section is re-implemented as Svelte 4 + SCSS.

## Findings that shape the plan

1. **Two apps, two branches.** helix-ed.org is this branch's codebase (`main`). biobrawl.helix-ed.org is a *separate SvelteKit app* on the `biobrawl` line (adapter-vercel, `src/variables.scss`, server `load`s, `static/data/legacy-results/*.json`). The BioBrawl redesign must be built on `biobrawl-2027-site-copy` (local-only, 1 commit ahead of `origin/biobrawl`, already has a worktree at `.claude/worktrees/biobrawl-2027-site-copy`). No code can be shared between the two by import — shared pieces (icons) are copied.
2. **Phosphor is not a dependency anywhere**, despite the note in `Icons.dc.html`. Plan: transcribe the design's inline SVGs into Svelte components (Phosphor is MIT — add an attribution line). No new npm dependency.
3. **Only desktop (1440px) is designed.** Mobile layouts are derived by us at `$mobile-width`; flagged for review.
4. **The karyotype hero is the one genuinely hard piece**: ~28 KB of stateful React (chromosomes, selectable genes/loci, zoom panel, typed headline). Everything else is static layout.
5. **Hardcoded facts in the mocks** (registration dates, "4th year", "34 teams", "6–7 schools signed up so far", past results) must come from existing data where it exists: BioBrawl `$currentEvent.schedule` (Sanity) and `static/data/legacy-results/{2024,2025,2026}.json`; HelixEd `featuredSubjects` from `uiCopy` (Sanity).
6. **Placeholders in the mocks**: `Angela [LAST NAME]` (BioBrawl quote). The "free summer program" email form on the HelixEd home has no backend.
7. `UI-REFRESH-PLAN.md` (Sep 2026) is partly superseded: its homepage icon/nav/stock-image work is replaced by this design; its about-us spacing, university-logo and BioBrawl-header-bug items are not covered by the design.

---

## Delegation model

| Tier | Used for | Why |
|---|---|---|
| **Opus (orchestrator, main session)** | Foundations/tokens (the contract every agent codes against), karyotype hero, page assembly, data-wiring decisions, final review of diffs & screenshots | Judgment-heavy, cross-cutting, or where a mistake propagates |
| **Sonnet** | One section component each, from a pre-sliced design excerpt + the token file. Data wiring to an existing store. Fix-ups after `npm run check` | Well-specified translation work with some judgment (responsive, a11y, Svelte idioms) |
| **Haiku** | Mechanical: slicing design files, asset cataloguing/conversion, SVG→Svelte icon transcription, running `check`/`build` and summarising errors, deleting dead files, sitemap/prerender entries | Zero design judgment, deterministic output |

**Token-saving rules for every delegated task**
- Agents receive a *slice* (`scratchpad/slices/<page>/<NN-section>.html` + its CSS), never the 125 KB full artboard.
- Each task brief = slice path + target file(s) + this file's "Agent contract" section + acceptance criteria. Agents don't re-explore the repo.
- Files written by parallel agents are disjoint; only Opus edits `+page.svelte`, `global.scss`/`variables.scss`, `app.html`.
- Reports back are ≤150 words: files changed, deviations from the design, open issues. No diffs pasted.
- Sonnet agents for Track B run in the existing `biobrawl-2027-site-copy` worktree (or a fresh branch off it).

### Agent contract (pasted into every brief)
- Svelte 4 syntax (`export let`, `$:`, `on:click`) — **not** Svelte 5 runes.
- `<style lang="scss">`; globals are auto-injected — **never** `@import` global.scss / variables.scss.
- Use tokens from `src/global.scss` (HelixEd) or `src/variables.scss` (BioBrawl); no raw hex values that duplicate a token.
- Responsive breakpoint: `$mobile-width`. Every section must work at 375px.
- All motion inside `@media (prefers-reduced-motion: no-preference)` or guarded in JS by `matchMedia`.
- Icons via `$lib/components/icons/*`, `currentColor`, `aria-hidden="true"` when decorative.
- Facts come from stores/data files, never typed in from the mock, unless the task brief says otherwise.
- Done = `npm run check` passes for the touched files.

---

## Phase 0 — Prep (Haiku ×2, parallel; ~0 judgment)

| # | Task | Model | Output |
|---|---|---|---|
| 0.1 | Slice each target artboard into per-`<section>` HTML files, each with the page `<style>` block prepended; also extract the `data-dc-script` JS of HelixEd-Redesign to its own file | Haiku | `scratchpad/slices/{helixed,biobrawl}/NN-name.html`, `karyotype.js` |
| 0.2 | Catalogue `assets/` (8 files): which artboard uses each, whether an equivalent already exists in either repo (`static/logo.png`, `static/images/biobrawl*.{png,webp}`), convert new ones to WebP at needed sizes | Haiku | `scratchpad/assets.md` + converted files |
| 0.3 | Extract the chosen icon option's SVGs + per-icon animation CSS from `Icons.dc.html` into a JSON map `{name: {svg, css}}` | Haiku | `scratchpad/icons.json` |

## Phase 1 — Foundations (Opus; small, blocking)

- **1.1 HelixEd tokens** in `src/global.scss`: ink `#04210c`, brand green `#00e000` / hover `#008a00` / deep `#00a800`, surfaces `#f6f8f3`, `#eaf3e6`, card radius, `.lift` hover shadow, CTA glow, pill "bubble" style as mixins. Montserrat 400–800 font loading in `app.html` (read `SEO-OPTIMIZATION.md` first — preload rules live there).
- **1.2 Motion primitives**: `src/lib/actions/reveal.ts` (IntersectionObserver `rise` on enter), global reduced-motion guard.
- **1.3 Icon component pattern**: one reference component (`icons/Bell.svelte`) showing props (`size`, `animated`) + motion CSS, so Haiku can mass-produce the rest identically.

## Phase 2A — HelixEd home (branch `ui/frontend-refresh`)

| # | Section (design order) | Model | Files | Notes |
|---|---|---|---|---|
| A1 | Nav (frosted, Enroll pill) + Footer (3 link columns) | Sonnet | `Navbar.svelte`, `Footer.svelte` | Keep BioBrawl link → subdomain logic and Sanity `featuredSubjects`; "Summer courses" → `/#courses` |
| A2 | **Karyotype hero** + typed headline | **Opus** | `KaryotypeHero.svelte` (+ data file) | Port from `karyotype.js`; keyboard-selectable loci; static fallback under reduced motion |
| A3 | BioBrawl promo band + "Two ways to grow" cards | Sonnet | `BioBrawlPromo.svelte`, `ProgramCards.svelte` | Dates/copy source per open question Q3 |
| A4 | Courses grid ("Start with the fundamentals") + "Why HelixEd" | Sonnet | `CourseGrid.svelte`, `WhyHelixEd.svelte` | Grid driven by `featuredSubjects`; subject → icon map |
| ~~A5~~ | ~~Free summer program interest form~~ | — | — | **Dropped** (decision Q4) |
| A6 | Icon components from `icons.json` | Haiku | `src/lib/components/icons/*.svelte` | Copies 1.3's pattern exactly |
| A7 | Assemble `+page.svelte`, remove the old homepage sections and the images/PNG icons that become unused, update attributions | Opus (assembly) + Haiku (deletions, attributions) | | |

A1, A3, A4, A6 run in parallel once Phase 1 lands. A2 runs at the same time in the main session.

## Phase 2B — BioBrawl home (worktree `biobrawl-2027-site-copy`)

**Decided: v2 Classic-Dark** (`BioBrawl-Classic-Dark.dc.html`). All-dark, Montserrat only, so no new fonts. Its behaviour, taken from the artboard's script:
- The nav hides when scrolling down past 120px and reappears on any scroll up. There is a "Past competitions ▾" dropdown, which maps to the existing `navigationEvents()` layout data.
- The hero has a typed rotating word ("doctor", "researcher", "scientist", "biotech investor", "physician-scientist", "innovator").
- A countdown (tiles) runs to the registration deadline, Jan 9 2027 11:59 PM PT, and switches to a "Registration … is closed" state after it passes.
- An infinite marquee of participating school names sits under the hero, with a "Competition details ⌄" scroll cue.
- Past results has year tabs (2026/2025/2024).

| # | Section (design order) | Model | Data source |
|---|---|---|---|
| B0 | Dark tokens in `src/variables.scss`, plus the reveal action and reduced-motion guard (ported from 1.2) | Opus | — |
| B1 | Nav: hide on scroll, past-competitions dropdown, Register pill | Sonnet | `data.events` from `+layout.server.ts` |
| B2 | Hero: stag logo, typed word, CTA, countdown tiles, closed state | Sonnet | Deadline from `$currentEvent` if it carries one, otherwise a single constant in `$lib/util.ts`. Countdown is client-only: render the static date during SSR so nothing hydrates mismatched |
| B3 | School marquee + "Competition details" cue | Sonnet | School list derived from `legacy-results/*.json`, deduped. Marquee pauses under reduced motion |
| B4 | "Preparing the next generation" (Know / Apply / Make the case) + "Why we built BioBrawl" quotes | Sonnet | Static copy |
| B5 | How it works (two event cards) + 2027 dates + $10 deposit | Sonnet | `$currentEvent.schedule` (reuse the existing `scheduleItems` logic) |
| B6 | "Learning beyond the competition" workshops | Sonnet | Static copy |
| B7 | Past results year tabs | Sonnet | `static/data/legacy-results/*.json` via `$lib/server/archives` / `$lib/public/archive.ts` |
| B8 | "Organized by university students" + final CTA band + footer | Sonnet | — |
| B9 | Copy icons from Track A (`icons/*`) into the BioBrawl repo, as dark-surface variants | Haiku | — |
| B10 | Assemble `+page.svelte`. Keep the existing `eventJsonLd` and `<Seo>` intact. The homepage is SSR (`prerender = false`), so check that nothing reads `window` at module scope | Opus | — |

Track B can start once 1.3 and A6 exist (it reuses the icons); B0 can start immediately.

## Phase 3 — Verification

| Step | Model |
|---|---|
| `npm run check` + `npm run build` in both trees; summarise only errors with file:line | Haiku |
| Fix reported errors (batched per file owner) | Sonnet |
| Headless screenshots of implementation at 1440 and 375, next to the design at 1440 (script already proven in this session) | Haiku runs the script |
| Visual diff review of screenshots, reduced-motion pass, keyboard pass on the karyotype hero | Opus |
| `/code-review` on each branch before PR | Opus |

Rough token split: Opus ~35% (foundations, hero, assembly, review), Sonnet ~50% (11 section tasks + fixes), Haiku ~15% (prep, icons, checks).

---

## Decisions (2026-12-02)

| # | Question | Decision |
|---|---|---|
| Q1 | BioBrawl variant | **v2 Classic-Dark** |
| Q2 | Icon option | **E**: Phosphor Duotone with meaningful motion, inlined as SVG |
| Q4 | "Free summer program" signup | **Dropped**. The section is not built |
| Q5 | Old `UI-REFRESH-PLAN.md` | Its homepage items are superseded. Its non-homepage items (about-us spacing, university-logo wall, missing headers on the BioBrawl subdomain) become a **follow-up phase** after this plan ships |

## Still open (non-blocking, with defaults)

- **Q3: hardcoded or CMS** for the BioBrawl promo band on the HelixEd home ("2027 Registration Now Open", Jan 9, "4th year", "34 teams"). *Default:* one typed constant in `src/lib/util.ts`, plus a follow-up issue to move it to the `uiCopy` document in Sanity once the studio has the fields.
- **Angela's surname** in the "Why we built BioBrawl" quote. *Default:* use `Angela [LAST NAME]` as a visible TODO and block merge until it's replaced.
- **Mobile.** *Default:* we derive layouts at `$mobile-width`, and the 375px screenshots go to you for review.

---

## Status (2026-12-02, end of first build pass)

Phases 0–2 are implemented in both trees and not committed. `npm run check` reports 0 errors in both, and both build.

- **HelixEd** (`ui/frontend-refresh`): new homepage (`src/lib/components/home/*`, hero in `BlastocystHero.svelte` + `src/lib/blastocyst/`, which replaced the karyotype hero in Dec 2026), restyled Navbar/Footer, tokens in `global.scss`, `reveal` action, a reduced-motion guard in `+layout.svelte`, and 19 icon components plus `SubjectIcon`. 21 orphaned images/components deleted; attributions updated. The footer contact email was fixed (`helix-ed.org` → `helixed.org`, matching /contact).
- **BioBrawl** (worktree `.claude/worktrees/biobrawl-2027-redesign`, branch `biobrawl-2027-redesign` off `biobrawl-2027-site-copy`): v2 Classic-Dark homepage (13 section components). The dark Navbar/Footer apply site-wide. Added `registration.closesAt` to `events.json`/types. The old page's "The details" block (prizes, eligibility, interest form, info doc) and the live-bracket section are kept as `Details.svelte` and `LiveBracket.svelte`.

### Known follow-ups
- ~~Angela surname~~: filled in as Angela Ling.
- Sass prints `mixed-decls` deprecation notices from the token mixins. They're harmless until Dart Sass 3. `silenceDeprecations` doesn't work through svelte-preprocess's legacy `renderSync`.
- `PastResults.svelte` takes school names and team/student counts from commented per-year maps, because the archives don't carry them.
- Locally, Sanity data is blocked by CORS (localhost isn't an allowed origin), so the HelixEd subject list shows its built-in fallback. Check on a Vercel preview.
- Old-plan items moved to a later phase: about-us spacing, university-logo wall, the missing security headers on the BioBrawl subdomain.
