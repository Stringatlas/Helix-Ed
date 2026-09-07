# Frontend UI Refresh Plan

Plan for the six UI issues raised for helix-ed.org and biobrawl.helix-ed.org.

**Branch:** `ui/frontend-refresh` (created off `main` @ `c2eee9f`)
**Date:** 2026-09-06
**Verification:** `npm run check` is the only automated gate in this repo. Everything else is manual — see [Verification](#verification).

Line references point at `main` @ `c2eee9f`.

---

## Two things to read before the rest

**1. The Bio Brawl page does not exist.** Item 6 asks to make the Bio Brawl page less static. `src/routes/bio-brawl/+page.svelte` is five lines:

```svelte
<script>
</script>

<h1>Welcome to the Bio Brawl page!</h1>
```

`git log -- src/routes/bio-brawl/` returns three commits, all subdomain plumbing (`7a6082a`, `c860a82`, `34b680e`). The page has never had content, and there is no Bio Brawl logo anywhere in `static/` or `src/lib/images/`. So item 6 is not "add animation to a page" — it is "build the page, and build it with motion as a first-class concern." That is the largest single piece of work here and it is blocked on a logo asset (§6.1). The rest of the plan does not depend on it.

**2. University logos carry trademark risk.** Item 3 asks for real university logos. MIT, Princeton, Stanford and UC Berkeley all publish trademark policies that restrict third-party use of their names, logos and seals — specifically where use could imply endorsement or affiliation. A commercial tutoring site displaying a wall of university logos is close to the centre of what those policies address. This is a business decision, not a technical one, so §3 delivers the component and the CMS plumbing either way, and documents the risk-reduction measures (monochrome treatment, wordmarks over seals, explicit disclaimer). Whether to ship real logos or fall back to styled text is left to the client.

---

## Summary of findings

The site's problems are not individually large, but they share a root cause: **there is no design system.** Spacing, color, iconography and motion are each decided independently at every call site. Concretely:

| Area | Evidence |
|---|---|
| Spacing | `about-us` uses three different horizontal insets on one page: `2rem`, `2rem`, and `clamp(2rem, 8vw, 8rem)` (`about-us/+page.svelte:73`, `:163`, `:95`). Vertical spacing is ad-hoc: `6px`, `8px`, `4px`, `2px`, `24px` inside one card. |
| Color | `$primary: #00e000` is used as a *text* color at `+page.svelte:341` and `about-us/+page.svelte:150`. Contrast against `#f8fafc` is **1.72:1**. White on `$primary` (every primary button) is **1.80:1**. WCAG AA needs 4.5:1 (3:1 for large text). Both fail by a wide margin. |
| Icons | 12 raster PNGs, 5 of which (`biology`, `chemistry`, `physics`, `math`, `economics`) are referenced nowhere in `src/` — dead weight still carrying Flaticon attribution obligations. `svelte-bootstrap-icons@3.1.1` is a dependency and is never imported. |
| Imagery | 19 MB in `src/lib/images/`. Two of the three hero images are Freepik stock whose own EXIF descriptions contradict their alt text (§5). |
| Motion | Four `@keyframes` in the entire codebase. Zero use of `svelte/transition`, `svelte/motion`, `svelte/animate` or `IntersectionObserver`. None of the four respects `prefers-reduced-motion`. |
| Dead code | `landingScene.ts`, `testScene.ts` (both three.js, 329 lines, unreferenced), `TestimonialCard.svelte`, `OptimizedImage.svelte`, `goals-transparent.png`, and the `isBioBrawl` store at `+layout.svelte:9` which is derived and never read. |

The plan therefore front-loads a small token layer (§0) that the other five items consume. Doing §1–§6 without it would re-scatter the same magic numbers.

---

## §0. Foundation: tokens, motion primitive, color fix

Do this first. Everything else builds on it. Small diff, no visual change on its own except the color fix.

### 0.1 Spacing and radius scale — `src/global.scss`

Add a scale and use it everywhere §1–§6 touches. Nothing else in the repo needs to change immediately; existing magic numbers get migrated opportunistically.

```scss
$space-1: 0.25rem;  $space-2: 0.5rem;   $space-3: 0.75rem;  $space-4: 1rem;
$space-5: 1.5rem;   $space-6: 2rem;     $space-7: 3rem;     $space-8: 4rem;

$radius-sm: 8px;   $radius-md: 12px;   $radius-lg: 20px;   $radius-pill: 999px;

// One page gutter, used by every full-width section.
$gutter: clamp(#{$space-5}, 6vw, #{$space-8});
$content-max: 1200px;
```

Also delete the dead `$color: red;` at `global.scss:1`.

### 0.2 Fix the green — `src/global.scss`

`$primary: #00e000` works as a fill behind large shapes and fails everywhere else. Split it rather than replacing it, so the brand's neon identity survives on buttons and accents while text becomes legible:

```scss
$primary: #00e000;        // unchanged — decorative fills, gradients, accent bars
$primary-ink: #0a7d32;    // text, links, on-light foreground  → 5.03:1 on $background-color
$primary-solid: #0a7d32;  // button fills carrying white text  → 5.26:1 with #fff
```

`#0a7d32` is a starting candidate (ratios computed against `$background-color: #f8fafc`); confirm with a contrast checker before merging, and let the client veto the hue.

Call sites to switch from `$primary` to `$primary-ink`:
- `+page.svelte:341` — the typewriter word in the 52px hero headline
- `about-us/+page.svelte:150` — bare `h2` rule
- `@mixin button-primary` (`global.scss:57`) — the gradient carries `color: white` from `@mixin button`

Leave `$primary` in the `::after` accent bars (`+page.svelte:180`, `about-us/+page.svelte:180`) and the `rgba($primary, …)` glows — those are decorative and unaffected by contrast rules.

### 0.3 Reduced-motion guard — `src/global.scss`

Non-negotiable before adding any of the motion in §1 and §6. Currently nothing in the repo honours it.

```scss
@media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
    }
}
```

JS-driven motion (§6) must additionally check `window.matchMedia('(prefers-reduced-motion: reduce)').matches` — the CSS rule cannot stop a `requestAnimationFrame` loop.

### 0.4 Scroll-reveal action — `src/lib/actions/reveal.ts` (new)

One `IntersectionObserver`-backed Svelte action, reused by §5 and §6. The repo has no `IntersectionObserver` usage today, so this is greenfield.

```ts
export function reveal(node: HTMLElement, opts: { delay?: number; y?: number } = {}) { … }
```

Behaviour: adds a `.revealed` class on first intersection, disconnects afterwards, and no-ops entirely under reduced motion. Roughly 30 lines, no dependency.

**Files:** `src/global.scss`, `src/lib/actions/reveal.ts` (new)

---

## §1. Translucent navbar

### Current state

`Navbar.svelte:110-118`:

```scss
nav {
    background: $background-color;
    color: white;
    padding: 12px 20px;
    border-style: solid;
    border-width: 0px 0px 1px 0px;
    border-color: black;
    margin: 0;
}
```

Three problems. The `1px solid black` bottom border is the harshest line on a site whose palette otherwise tops out at `#1e293b`. The flat `#f8fafc` fill sits *on top of* the homepage's gradient body (`+page.svelte:394`) rather than participating in it, so the nav reads as a separate pasted-on strip. And `color: white` is dead — every descendant is re-colored by `a { color: $text-color }` at `Navbar.svelte:105`.

### Plan

**1.1 Frosted glass.** Replace the fill and border:

```scss
nav {
    background: rgba($background-color, 0.72);
    backdrop-filter: blur(12px) saturate(180%);
    -webkit-backdrop-filter: blur(12px) saturate(180%);
    border-bottom: 1px solid rgba($accent, 0.08);
    transition: background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    nav { background: rgba($background-color, 0.96); }
}
```

The `@supports` fallback matters: without it, browsers lacking `backdrop-filter` render a 72%-opaque bar with page content legibly bleeding through it.

**1.2 Scroll state.** Translucency only reads as intentional if it changes. At the top of the page the nav should be near-transparent and borderless so the hero runs full-bleed underneath it; after ~40px of scroll it settles into the frosted state with a soft shadow.

In `+layout.svelte`, `<svelte:window bind:scrollY />` and pass a `scrolled` prop to `<Navbar>`. Toggle a `.scrolled` class. This requires the hero to actually sit under the nav — see 1.4.

**1.3 Dropdown and mobile panel.** `Navbar.svelte:141` (`.dropdown-menu`) and `:200` (mobile `.nav-links.active`) both use the same opaque `background: $background-color`. Give both the frosted treatment plus `border: 1px solid rgba($accent, 0.08)` and `border-radius: $radius-md`, so the nav and its surfaces are one material. The dropdown's `box-shadow: 0 8px 16px rgba(0,0,0,0.2)` is heavy for a light theme — drop to `0 8px 24px rgba($accent, 0.10)`.

**1.4 Let the hero run under the nav.** `+layout.svelte:44` sets `main { margin-top: $nav-height }`, which reserves solid space below a fixed nav and defeats the point of translucency. Change to `padding-top` on inner sections that need it, and let `#landing-section` (`+page.svelte:296`) start at `y=0` with `padding-top: $nav-height` internally and `min-height: 100vh`. Its `height: calc(100vh - $nav-height)` becomes `min-height: 100vh`.

**1.5 Verify `$nav-height`.** `global.scss:24` hardcodes `69px`. The nav computes to `12px + 40px + 12px + 1px = 65px` plus whatever the inline `<img>` baseline adds. It is a magic number that other layout depends on. Measure the rendered height and either correct it or make the nav explicitly `height: $nav-height` so the constant becomes authoritative rather than aspirational.

**1.6 Enroll button contrast.** `Navbar.svelte:80` inherits `@mixin button-primary` → white on `#00e000` at 1.80:1. Fixed by §0.2.

**Files:** `src/lib/components/Navbar.svelte`, `src/routes/+layout.svelte`, `src/routes/+page.svelte`, `src/global.scss`

**Acceptance:** nav is transparent over the hero at scroll 0, frosted after 40px, legible over the homepage gradient, the about-us light background, and the (dark) Bio Brawl hero from §6; mobile menu panel matches; no hard black lines remain; `backdrop-filter`-less browsers get a near-opaque bar.

---

## §2. Real icons

### Current state

Every icon on the site is a raster PNG.

| Icon | File | Where |
|---|---|---|
| Book | `icons/book.png` | `+page.svelte:2`, rendered at 80×80 (`:246`) |
| School | `icons/school.png` | `+page.svelte:4` |
| Money | `icons/money.png` | `+page.svelte:3` |
| Instagram / Facebook / LinkedIn | `icons/*.png` | `Footer.svelte:2-4`, recolored with `filter: invert(75%)` (`:50`) |
| Chevron "▼" | literal text character | `Navbar.svelte:41` |
| Hamburger | inline `<svg>` pasted from Bootstrap Icons | `Navbar.svelte:58-65` |
| Card toggle chevron | inline `<svg>` | `InstructorCard.svelte:55` |
| biology, chemistry, physics, math, economics | `icons/*.png` | **referenced nowhere** |

`filter: invert(75%)` in the footer exists solely because the source PNGs are black and cannot be recolored — a workaround that disappears with SVG.

### Plan

**2.1 Adopt `unplugin-icons`.** Verified against npm on 2026-09-06:

| Package | Version | Svelte 4 support |
|---|---|---|
| `unplugin-icons` | 23.0.1 | peer `^3.0.0 \|\| ^4.0.0 \|\| ^5.0.0` ✅ |
| `@iconify-json/lucide` | 1.2.129 | data only ✅ |
| `@iconify-json/simple-icons` | 1.2.94 | data only ✅ |
| `lucide-svelte` | 1.0.1 | peer `^3 \|\| ^4 \|\| ^5.0.0-next.42` ✅ (alternative) |
| `@iconify/svelte` | 5.2.2 | peer **`>5.0.0`** ❌ **do not use — this repo is Svelte 4** |

`unplugin-icons` is the recommendation because it covers both needs with one plugin: Lucide for UI glyphs and Simple Icons for the social brand marks. Icons compile to inline Svelte components at build time — tree-shaken, no runtime, no network fetch, `currentColor`-driven.

```bash
npm i -D unplugin-icons @iconify-json/lucide @iconify-json/simple-icons
```

`vite.config.ts` — add alongside the existing `imagetools()`:

```ts
import Icons from 'unplugin-icons/vite';
// plugins: [ sveltekit(), imagetools({…}), Icons({ compiler: 'svelte' }) ]
```

`src/app.d.ts` — add `/// <reference types="unplugin-icons/types/svelte" />` so `~icons/*` imports typecheck under `npm run check`.

Usage: `import BookOpen from '~icons/lucide/book-open';` then `<BookOpen />`.

If the extra Vite plugin is unwanted, `lucide-svelte@1.0.1` is a drop-in for everything except the three social marks, which would then need hand-vendored SVGs.

**2.2 Mapping.**

| Replace | With |
|---|---|
| `book.png` — Outstanding Curriculum | `~icons/lucide/book-open` |
| `school.png` — Top-Tier Instructors | `~icons/lucide/graduation-cap` |
| `money.png` — Quality at a Low Cost | `~icons/lucide/piggy-bank` |
| `instagram.png` | `~icons/simple-icons/instagram` |
| `facebook.png` | `~icons/simple-icons/facebook` |
| `linkedin.png` | `~icons/simple-icons/linkedin` |
| `▼` text glyph (`Navbar.svelte:41`) | `~icons/lucide/chevron-down`, rotated 180° via CSS when `isDropdownOpen` |
| Hamburger `<svg>` (`Navbar.svelte:58-65`) | `~icons/lucide/menu` ↔ `~icons/lucide/x`, crossfading on `mobileMenuOpen` |
| Card chevron (`InstructorCard.svelte:55`) | `~icons/lucide/chevron-down` with `transform: rotate()` transition |

For subject iconography (navbar dropdown, and any future subject pages) use `lucide/flask-conical` (chemistry), `lucide/atom` (physics), `lucide/dna` (biology), `lucide/sigma` (math), `lucide/trending-up` (economics). These replace the five dead PNGs conceptually — the PNGs themselves are simply deleted.

**2.3 Style the icons as a set.** The `#why` icons currently get `filter: drop-shadow(0 4px 8px rgba($primary, 0.3))` (`+page.svelte:249`) — a drop shadow on a raster to fake depth. With SVG, style them properly: `width: 2.5rem; height: 2.5rem; color: $primary-ink; stroke-width: 1.5`, optionally inside a `$radius-md` tinted square (`background: rgba($primary, 0.10)`, `padding: $space-3`) so they read as a deliberate set rather than three unrelated pictures.

Footer: delete `filter: invert(75%)` (`Footer.svelte:50`) and set `color: rgba($background-color, 0.75)` with a hover to full opacity.

**2.4 Clean up.**
- `git rm` all 12 files in `src/lib/images/icons/`.
- `npm uninstall svelte-bootstrap-icons` — dependency since install, never imported (`grep -rn "bootstrap-icons" src/` → no matches).
- Rewrite `src/routes/attributions/+page.svelte`: all eight Flaticon lines (`:2-9`) become obsolete once the PNGs are gone. Add Lucide (ISC) and Simple Icons (CC0) credit. Keep the two Freepik lines (`:11-12`) only for as long as §5 keeps those images.

**Files:** `vite.config.ts`, `src/app.d.ts`, `package.json`, `src/routes/+page.svelte`, `src/lib/components/Footer.svelte`, `src/lib/components/Navbar.svelte`, `src/lib/components/InstructorCard.svelte`, `src/routes/attributions/+page.svelte`, delete `src/lib/images/icons/`

**Acceptance:** no `<img>` renders an icon anywhere; every icon inherits `currentColor`; `filter: invert()` is gone; `npm run check` passes with `~icons/*` imports typed; the attributions page matches what is actually shipped.

---

## §3. University logos

### Current state

The data already exists. `src/lib/types.ts:6` declares `school: string` on `Instructor`, the GROQ query at `stores.ts:18` is `*[_type == "instructor"]{..., "imageUrl": image.asset->url}` (so `school` comes through with the spread), and `InstructorCard.svelte:45` renders it as a bare `<h4>{instructorData.school}</h4>` under the instructor's subjects.

The claim is also made three times in prose with no evidence attached:
- `+page.svelte:53` — "Our instructors come from top universities"
- `about-us/+page.svelte:22` — "hailing from prestigious universities from around the United States"
- `about-us/+page.svelte:35` — "from top universities"

And `about-us/+page.svelte:40` illustrates it with `ucberkeley.jpg` — a 4.6 MB, 6000×4000, unattributed campus photo (see §5).

### Plan

**3.1 Source logos through Sanity, not the repo.** CLAUDE.md records the repo convention: when an admin would plausibly want to change something, it comes from Sanity. Hardcoding a `school → logo file` map keyed on a free-text string would break the first time someone types "U.C. Berkeley" instead of "UC Berkeley".

Preferred shape — a new `school` document type in the Sanity studio (which lives outside this repo):

```
school: { name, slug, logo (image, SVG-capable), wordmark (image), url }
instructor.school: reference → school
```

Query becomes:

```groq
*[_type == "instructor"]{
  ...,
  "imageUrl": image.asset->url,
  "school": school->{name, "logoUrl": logo.asset->url, url}
}
```

This is a breaking change to `Instructor.school` (string → object), so `types.ts:6` and `InstructorCard.svelte:45` change together.

Minimal alternative if the studio can't be restructured now: add a single `schoolLogo` image field to the existing `instructor` document and project `"schoolLogoUrl": schoolLogo.asset->url`. Less normalized (the logo is re-uploaded per instructor) but a one-field change.

**Interim fallback, so the UI ships before the CMS work:** `static/universities/<slug>.svg` plus a normalizing lookup (`school.toLowerCase().replace(/[^a-z]/g, '')`) in `src/lib/util.ts`, falling back to the existing text `<h4>` when there is no match. Delete the lookup once Sanity carries the logos.

**3.2 Two surfaces.**

*A — Logo strip, homepage.* A `<LogoWall />` component placed directly under the hero, replacing the unevidenced prose claim with evidence:

> **Learn from students at**
> [ MIT ] [ Princeton ] [ Stanford ] [ UC Berkeley ] [ … ]

Monochrome (`filter: grayscale(1)`, `opacity: 0.65`), 32–40px tall, `align-items: center` on a flex row with `gap: $space-7`, wrapping on narrow viewports. Deduplicate from `$teachers`/`$officers` so the strip is generated from real staff rather than an aspirational hardcoded list. On mobile, either wrap to two rows or use a slow CSS marquee — **paused under `prefers-reduced-motion`**.

*B — Card lockup.* In `InstructorCard.svelte`, replace the plain `<h4>` with a small logo (20px) plus the school name, so the card carries the mark at the point where it is actually attributable to a person.

*C — about-us.* Place the same `<LogoWall />` above `#team`, and drop `ucberkeley.jpg` (§5). A logo row is a better answer to "our instructors come from top universities" than a photograph of one campus.

**3.3 Risk reduction.** If real logos ship:
- **Prefer wordmarks over seals and shields.** Institutional seals are the most tightly protected marks (MIT's seal and Berkeley's seal both carry explicit restrictions well beyond their wordmarks).
- Render monochrome, at uniform height, with no modification to letterforms.
- Add a disclaimer immediately below the strip, small but not hidden: *"Instructors are current students at these institutions. Helix-Ed is not affiliated with, endorsed by, or sponsored by any university shown."*
- Do not place a logo adjacent to a price, a guarantee, or a results claim.

If the client would rather not carry the risk, the same component renders `school` as a styled wordmark (a serif face, letterspaced, monochrome) — visually close to the intent, with no marks used. Build the component so the logo is optional and the text is always the fallback, and this becomes a per-school content decision rather than a code change.

**Files:** `src/lib/components/LogoWall.svelte` (new), `src/lib/components/InstructorCard.svelte`, `src/lib/types.ts`, `src/lib/stores/stores.ts`, `src/routes/+page.svelte`, `src/routes/about-us/+page.svelte`, `src/lib/util.ts`, plus Sanity studio schema (separate repo)

**Acceptance:** logo strip renders from live instructor data with a text fallback for any school lacking a logo; no layout shift when logos load; disclaimer present; strip legible in the frosted-nav scroll state.

---

## §4. Instructor widget margins

### Current state — the numbers

`about-us/+page.svelte` uses three different horizontal insets on one page:

| Section | Rule | Inset |
|---|---|---|
| `#title` | `:73` `padding: 4rem 2rem` | 2rem |
| `.middle-section` | `:95` `margin: 4rem clamp(2rem, 8vw, 8rem)` | up to 8rem |
| `#team` | `:163` `padding: 4rem 2rem` | 2rem |

So the instructor grid runs up to 6rem wider than the Mission and Story blocks directly above it. The left edges do not line up.

Vertically, the spacing above and below the instructor section compounds across four rules:

```
above:  .middle-section margin-bottom 4rem  +  #team margin-top 2rem  +  #team padding-top 4rem   = 10rem
below:  last row div margin-bottom 3rem     +  #team padding-bottom 4rem                          =  7rem
```

Ten rem of empty space before "Founders" and seven before the footer. That is the complaint in item 4, precisely located.

Two further issues in the same block (`about-us/+page.svelte:190-198`):

```scss
div {
    display: flex; flex-direction: row; gap: 2rem;
    flex-wrap: wrap; align-items: center; justify-content: center;
    margin-bottom: 3rem;
}
```

- `align-items: center` vertically centers cards of unequal height, so the row has a ragged top edge instead of a baseline.
- Worse: `InstructorCard.svelte:170` expands `#bottom-container` with `margin-top: 24px` on click. Combined with `align-items: center`, expanding one card **shifts every other card in the row vertically**. That is a real interaction bug, not just a spacing preference.

Inside the card, the text stack uses `6px` / `8px` / `4px` / `2px` / `0` margins (`InstructorCard.svelte:117, 125, 134, 135, 143`) — five values on no scale — inside `padding: 20px` (`:180`).

### Plan

**4.1 One page gutter.** Introduce `$gutter` (§0.1) and apply it to `#title`, `.middle-section` and `#team` alike. Wrap section content in a `max-width: $content-max; margin-inline: auto` container so the page has one measure instead of three.

**4.2 Collapse the vertical stack to a single owner.** Spacing between sections should be declared once, not accumulated from four directions:

```scss
#team {
    padding: $space-8 $gutter;   // was 4rem 2rem + margin-top 2rem
    // margin-top removed — .middle-section's own bottom margin is the separator

    h1 { margin-bottom: $space-6; }   // was 3rem
    h2 { margin-bottom: $space-5; }   // was 2rem
}
```

Move the inter-subsection rhythm off the card row (`margin-bottom: 3rem`) and onto the subsection heading, so "Founders → Our Instructors → Our TAs" spacing lives in one rule. Target roughly 6rem above the section and 5rem below, down from 10 and 7.

**4.3 Grid instead of centered flex-wrap.** Replaces both the ragged edge and the jump-on-expand:

```scss
#team .card-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: $space-5;
    width: 100%;
    max-width: $content-max;
    align-items: start;        // tops align; expanding one card no longer moves its neighbours
}
```

Give the wrapper divs an actual class rather than relying on the `#team div` descendant selector, which currently matches any `div` in the subtree.

**4.4 Normalize the card interior.** In `InstructorCard.svelte`: `padding: $space-5` (24px, up from 20px), and collapse the five text margins onto the scale — `$space-2` between name and role, `$space-1` between role lines, `0` on the school line, with the block spaced by a single `gap` on a flex column instead of per-element margins.

**4.5 Animate the expansion.** `#bottom-container` toggles `margin-top: 0 → 24px` with no height transition, so the bio appears instantly. Switch to `display: grid; grid-template-rows: 0fr → 1fr` with `overflow: hidden` and a `0.3s ease` transition — the modern height-auto transition — and rotate the chevron in step. This is a genuine improvement to the "widget" feel and costs four lines.

**Files:** `src/routes/about-us/+page.svelte`, `src/lib/components/InstructorCard.svelte`, `src/global.scss`

**Acceptance:** left edges of `#title`, `.middle-section` and `#team` align at every breakpoint; expanding a card moves nothing but that card; card tops align within a row; the section reads as ~6rem above / ~5rem below rather than 10/7.

---

## §5. Stock images

### Current state — with receipts

`src/lib/images/` is **19 MB**. The EXIF descriptions are damning:

| File | Size | Dimensions | EXIF description | Used as |
|---|---|---|---|---|
| `tutor.jpg` | 952 K | 4167×4167 | *"Online business meetings help businesses in the global environment of the coronavirus pandemic. The staff is presenting the pla[n]"* | `alt="Tutor teaching two students"` (`+page.svelte:79`) |
| `goals.jpg` | 2.1 M | 7730×7730 | *"Clever man, student standing on books stack with flag. Self learning, personal improvement, knowledge obtaining."* | `alt="Vector art of person achieving academic success"` (`+page.svelte:86`) |
| `classroom.jpg` | 2.8 M | 6000×4000 | — | Our Mission (`about-us:25`) |
| `ucberkeley.jpg` | 4.6 M | 6000×4000 | — | Our Story (`about-us:40`) |
| `testimonials/testimonial-student.jpg` | 6.3 M | 8256×5504 | — | **unused** |
| `testimonials/testimonial-parent.jpg` | 1.0 M | 3456×4608 | — | **unused** |
| `goals-transparent.png` | 708 K | 2000×2000 | — | **unused** |

The homepage's "University-Led Education That Makes a Difference" section is illustrated with a COVID-era corporate video-conferencing stock illustration. It is not a picture of tutoring.

`classroom.jpg`, `ucberkeley.jpg` and both testimonial photos appear on **no** attribution line (`attributions/+page.svelte` credits only the eight Flaticon sets and the two Freepik vectors) — their provenance should be established before they ship again.

**Separate performance finding.** `vite.config.ts` sets imagetools `defaultDirectives` to `{ format: 'webp', quality: '80' }` — format and quality, but **no width**. Nothing resizes. A 6000×4000 source is converted to a 6000×4000 WebP and shipped, then scaled down in CSS by `max-height: 400px`. Every image on the site is roughly an order of magnitude larger than it needs to be.

### Plan

**5.1 Delete what is unused.** `git rm` `goals-transparent.png`, `testimonials/`, and `src/lib/components/TestimonialCard.svelte` (unreferenced — `grep -rn "TestimonialCard" src/` → no matches). That is 8 MB and one dead component. If testimonials are planned, rebuild the component against real Sanity content rather than preserving a stub around two stock photos.

**5.2 Replace, don't re-stock.** The instinct will be to swap one stock image for another. Prefer replacing the image slot with content that carries information:

| Slot | Now | Proposed |
|---|---|---|
| `#why` icons (`+page.svelte:45-59`) | 3 Flaticon PNGs | Lucide icons — §2 |
| `#about-approach` (`+page.svelte:79`) | `tutor.jpg` | **"How a Helix-Ed class runs"** — 3–4 numbered steps with Lucide icons (`calendar-check` → `users` → `notebook-pen` → `chart-line`). More informative than any photo and needs no asset. |
| `#student-success` (`+page.svelte:86`) | `goals.jpg` | **Stat row** — students taught / subjects offered / average session size, as large numerals with `svelte/motion` count-up on reveal. **Only with real numbers from the client.** If none exist, use `<LogoWall />` from §3 instead. Do not invent figures. |
| `about-us` Our Mission (`:25`) | `classroom.jpg` | A real screenshot or photo from an actual Helix-Ed session (client-supplied), or drop the image and widen the copy to a single centered measure. |
| `about-us` Our Story (`:40`) | `ucberkeley.jpg` | `<LogoWall />` from §3 — see the trademark note there for why a single named campus photo is the worse option. |

**5.3 Fix the resize gap for whatever survives.** Either give `defaultDirectives` a width, or — better, since different slots need different sizes — use explicit query imports at each call site:

```ts
import tutorSrc from '$lib/images/session.jpg?w=480;960;1440&format=webp&as=srcset';
```

paired with `<img srcset={tutorSrc} sizes="(max-width: 750px) 100vw, 50vw" width height loading="lazy">`. Explicit `width`/`height` also removes the CLS these images currently cause.

**5.4 Decide `OptimizedImage.svelte`.** It exists, is unreferenced, and CLAUDE.md already flags it. Either make it the wrapper that owns the srcset/sizes/dimension logic from 5.3 — which is the natural home for it — or delete it. Leaving it unused for another cycle is the one option to avoid.

**5.5 Update attributions.** Once `tutor.jpg` and `goals.jpg` are gone, `attributions/+page.svelte:11-12` (Freepik / jcomp / vectorjuice) can go too. Combined with §2.4 that empties the page — replace it with credits for whatever ships, or remove the route (and its entry in `svelte.config.js` `entries` **and** `static/sitemap.xml`).

**Files:** `src/routes/+page.svelte`, `src/routes/about-us/+page.svelte`, `src/routes/attributions/+page.svelte`, `vite.config.ts`, `src/lib/components/OptimizedImage.svelte`, delete `src/lib/images/{goals,goals-transparent,tutor,classroom,ucberkeley}.*` and `src/lib/images/testimonials/`, `src/lib/components/TestimonialCard.svelte`

**Acceptance:** no image on the site depicts something other than what its `alt` claims; `src/lib/images/` under 2 MB; every remaining `<img>` has explicit `width`/`height` and a `srcset`; attributions page matches shipped assets.

---

## §6. Bio Brawl

### Current state

Five lines (quoted at the top of this document). No logo asset. `/bio-brawl` **is** already in the prerender `entries` array (`svelte.config.js`), so no build config change is needed for the page itself — any new subroute (`/bio-brawl/rules`) must be added there and to `static/sitemap.xml`.

Real facts available for content, from `about-us/+page.svelte:33-34`: the BioBrawl biology competition was launched by the Basis Independent Silicon Valley USABO Club in **May 2024**, with **eight teams** and **over 40 participants**, and HelixEd was founded on the back of it.

Two pieces of latent scaffolding to activate:
- `+layout.svelte:9` derives `isBioBrawl` from the route and **never uses it**. The intent to give Bio Brawl its own chrome is already in the code.
- `src/lib/landingScene.ts` and `src/lib/testScene.ts` are 329 lines of unreferenced three.js, and `three@0.166.1` is a production dependency carried entirely for them.

### 6.1 Blocker: the logo

Item 6 describes "a big biobrawl logo" at the top of the page. There isn't one in the repo. **The animation plan below assumes an SVG logo**, because the strongest effect (stroke draw-on) requires paths. If only a raster exists, the hero falls back to transform/filter/mask effects — still good, meaningfully less striking. Getting an SVG (or a vector source to convert) is the single highest-leverage unblock for this section.

Also needed: Bio Brawl's own palette. The Helix-Ed light theme (`#f8fafc` + neon green) is a poor fit for a competition brand; a dark hero is the obvious direction, which is also why §1.2's scroll-aware nav matters here.

### 6.2 Page structure

1. **Hero** — full viewport, dark. Big animated logo, tagline, next-event date, primary CTA.
2. **What is Bio Brawl** — short explainer, 3 icon cards.
3. **Format** — rounds/bracket, animated.
4. **By the numbers** — 8 teams, 40+ participants, May 2024. Count-up on scroll.
5. **FAQ** — accordion reusing the expand mechanic from §4.5.
6. **Register** — CTA + form link.

### 6.3 Motion system

This is the substance of item 6. The repo currently has four `@keyframes` and no Svelte motion primitives at all, so this is built from scratch — deliberately, in layers, cheapest first.

**Layer 1 — Hero logo reveal (the centrepiece).** With an SVG logo:

```
stroke-dasharray / stroke-dashoffset draw-on   (~1.2s, ease-out)
  → fill fades in behind the strokes           (~0.4s)
  → settles into a slow idle float             (6s translateY ±8px, infinite)
```

Then bind it to scroll: as the user leaves the hero, the logo scales down and fades while the tagline rises — a scroll-linked parallax driven by `bind:scrollY` and a CSS custom property, not a JS-per-frame transform.

**Layer 2 — Ambient background.** A DNA double-helix motif in SVG, slowly rotating and undulating behind the hero at low opacity, plus a subtle drifting particle field. Pure SVG/CSS.

On three.js: it is *already installed*, so a WebGL hero costs no new dependency. Recommend against it anyway — it is a large bundle and a battery cost on mobile for a marketing hero, and the two existing scene files are a solar system and a Christmas tree, neither of which is a starting point. **Recommend instead: delete both scene files and `npm uninstall three @types/three`**, unless the client specifically wants WebGL, in which case the helix becomes a genuine reason to keep it.

**Layer 3 — Scroll reveals.** Every section below the hero enters with `use:reveal` (§0.4) — a 24px rise plus fade, staggered ~80ms across siblings. This is what removes "static" from the rest of the page.

**Layer 4 — The bracket.** For a competition page, an animated bracket is both on-theme and genuinely illustrative: SVG connector lines drawing in via `stroke-dashoffset` as the section enters, team slots popping in along them.

**Layer 5 — Numbers and countdown.** `tweened` from `svelte/motion` counts 0 → 8 teams and 0 → 40 participants on reveal. A live countdown to the next event is real, useful movement rather than decoration.

**Layer 6 — Interaction.** Reuse the mousemove radial-gradient hover already written for the homepage CTA (`+page.svelte:18-26, 121-138`) on the register button; hover lift on cards; the §4.5 grid-rows transition for the FAQ.

**Reduced motion is mandatory.** The CSS guard from §0.3 covers the keyframes and transitions; every JS-driven layer (1, 2, 5) must additionally check `matchMedia('(prefers-reduced-motion: reduce)').matches` and render the end state immediately.

### 6.4 Chrome

Wire up the dead `isBioBrawl` store: on Bio Brawl routes the nav shows the Bio Brawl mark instead of the Helix-Ed logo, drops the marketing links in favour of the page's own sections plus a "← Helix-Ed" link, and starts fully transparent over the dark hero (§1.2). The footer likewise needs a dark variant.

### 6.5 Bug found while surveying — subdomain headers

`src/hooks.ts:7-10`:

```ts
if (host && host.startsWith('biobrawl.')) {
    url.pathname = `/bio-brawl${url.pathname}`;
    return resolve({ ...event, url });
}
```

This returns early, **skipping the entire header block below it**. Every response served from `biobrawl.helix-ed.org` therefore ships without `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` or any `Cache-Control`. (`vercel.json` still applies its own header set at the platform layer, so this is a defence-in-depth gap rather than a total absence — but the two config sites are already documented as needing to stay consistent.) Fix by rewriting the URL and falling through to the shared `resolve`/header path instead of returning.

**Files:** `src/routes/bio-brawl/+page.svelte`, `src/lib/components/BioBrawlHero.svelte` (new), `src/lib/components/Bracket.svelte` (new), `src/lib/components/Countdown.svelte` (new), `src/lib/actions/reveal.ts`, `src/routes/+layout.svelte`, `src/lib/components/Navbar.svelte`, `src/lib/components/Footer.svelte`, `src/hooks.ts`, `static/biobrawl/` (new assets)

**Acceptance:** hero animates on load and responds to scroll; every section below the fold enters on reveal; the whole page renders correctly and statically under `prefers-reduced-motion`; nav and footer use Bio Brawl chrome on `/bio-brawl` and the subdomain; subdomain responses carry security headers; page still prerenders.

---

## Sequencing

Six commits on `ui/frontend-refresh`, ordered so each is independently reviewable and nothing later rewrites something earlier.

| # | Commit | Depends on | Size |
|---|---|---|---|
| 1 | `Add spacing/color tokens, reduced-motion guard, reveal action` (§0) | — | S |
| 2 | `Replace raster icons with Lucide and Simple Icons` (§2) | 1 | M |
| 3 | `Make navbar translucent and scroll-aware` (§1) | 1, 2 | M |
| 4 | `Fix instructor section spacing and expand behaviour` (§4) | 1 | S |
| 5 | `Replace stock imagery; add university logo wall` (§3, §5) | 1, 2 | L |
| 6 | `Build Bio Brawl page with motion` (§6) | 1, 2, 3 | XL |

Commits 2–5 are the Helix-Ed site and can ship as one PR. Commit 6 is a separate PR — it is roughly as much work as the other five combined and is gated on assets.

## Verification

No test suite, linter or formatter exists. The gate is:

1. `npm run check` — must pass clean (note it also typechecks the new `~icons/*` imports once §2.1's `app.d.ts` reference is added).
2. `npm run build && npm run preview` — confirms prerendering still succeeds for all eight `entries`; watch for new `handleHttpError` warnings.
3. Manual pass at **375 / 768 / 1280 / 1920** on: `/`, `/about-us`, `/enroll`, `/contact`, `/recruiting`, `/bio-brawl`.
4. Navbar checked over each distinct background: homepage gradient, about-us flat, Bio Brawl dark hero.
5. macOS/iOS Safari specifically, for `backdrop-filter` and `-webkit-backdrop-filter`.
6. OS-level "Reduce Motion" enabled — every page must render complete and static.
7. Contrast check on `$primary-ink` and every button variant (target AA 4.5:1, 3:1 large).
8. Lighthouse before/after on `/` — §5.3 should move LCP and total bytes substantially.
9. `biobrawl.helix-ed.org` on a preview deployment, since the subdomain rewrite cannot be exercised on localhost (`Navbar.svelte:8` special-cases localhost to `/bio-brawl`).

## Open questions

Not blocking — the plan proceeds under the stated assumptions — but each changes the outcome:

1. **Bio Brawl logo**: is there an SVG (or vector source)? Determines whether §6.3 Layer 1 is the draw-on reveal or a fallback.
2. **Bio Brawl palette**: dark theme confirmed? Is there existing brand art from the May 2024 event?
3. **University logos**: does the client accept the trademark exposure in §3.3, or ship the styled-wordmark fallback?
4. **Real photography**: are there usable photos from actual sessions, or should image slots become content blocks (§5.2)?
5. **Real numbers**: any outcome data for the stat row, or use the logo wall instead? No figures will be invented.
6. **three.js**: delete it (recommended) or keep it for a WebGL Bio Brawl hero?
7. **Testimonials**: shipping soon, or delete the component and photos?

## Explicitly out of scope

- The unresolved critical issues in `SEO-OPTIMIZATION.md` (robots.txt blocking `/_app/`, the sitewide homepage canonical, empty server-rendered course pages). §5.3 and §6.5 brush against that territory; nothing here fixes it. The `load`-function refactor it calls for would touch every file in this plan and should be sequenced separately.
- `console.log` subscriptions in `stores.ts:40-46`.
- `CourseCard.svelte`, `/enroll`, `/contact`, `/recruiting` beyond what the token and icon changes reach.
