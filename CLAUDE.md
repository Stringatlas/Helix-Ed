# HelixEd websites: orientation for Claude Code

One repo, two sites, two long-lived branches:

| Branch | Site | Local clone (founder's machine) |
|---|---|---|
| `main` | helix-ed.org (HelixEd courses, About, Enroll) | `~/Helix-Ed` |
| `biobrawl` | biobrawl.helix-ed.org (BioBrawl competition site) | `~/Helix-Ed-biobrawl` |

SvelteKit 2, **Svelte 4 syntax** (`export let`, `$:`; not runes), TypeScript,
SCSS, 4-space indent. Both branches deploy on **Vercel** from
**Stringatlas/Helix-Ed**: a merge to `main` or `biobrawl` goes live. In the clones, the remote
`upstream` is Stringatlas/Helix-Ed (where PRs go) and `origin` is the
Helix-Ed/Helix-Ed mirror.

The BioBrawl **live scoring app** is a different repo (`~/biobrawl-scoring`,
Helix-Ed/biobrawl-scoring) with its own CLAUDE.md. Don't mix work between them.

## Before you start

1. `git status`, `git branch --show-current`, `git fetch upstream`.
2. Branch from `upstream/main` (HelixEd site) or `upstream/biobrawl` (BioBrawl
   site). Never commit to `main` or `biobrawl` directly.
3. Open the PR against the matching base on Stringatlas/Helix-Ed.

## Token spend: delegate to cheaper subagents

Keep the main session for decisions, ambiguous requests, cross-cutting changes
and the final review. Hand bounded work to cheaper agents:

- **haiku-worker**: mechanical, low-judgment work. Searching code, reading
  and summarising files, running `npm run check` / build and reporting, git
  housekeeping (switching branches, committing and pushing a ready change,
  opening a PR from a written description), renames, formatting.
- **sonnet-worker**: well-scoped implementation from a clear spec. A
  component change, a GROQ query update, a bug fix, tests.
- Give each worker its exact folder, branch, files it owns, and an acceptance
  check. Run independent slices (e.g. the `main` and `biobrawl` halves of
  one change) in parallel, then **review their diffs yourself** before
  pushing or merging.
- Don't spawn an agent for a two-line edit. Doing it directly is cheaper.

## Content comes from Sanity

| Sanity project | Studio repo | Used by |
|---|---|---|
| `snhw886v` (HelixEd) | `~/Helix-Ed-SanityIO` | HelixEd site; the BioBrawl site's team section |
| `j0eueaqb` (BioBrawl) | `~/BioBrawl-SanityIO` | BioBrawl site (events, results, schedule) |

Clients: `src/lib/stores/sanityClient.ts`. Schema changes happen in the Studio
repos, so a field the site reads must exist there (and be deployed) first.

**Team members** (`_type == "instructor"`, titled "Team Member" in Studio):
- `roles`: references to Role documents (`_type == "biobrawlRole"`). Any
  number, none by default. Titles `Teacher`, `TA` and `Good Kitty` (the
  mascot; `Mascot` is its old title) are special-cased in code.
  `normalizeRoles` in `src/lib/stores/stores.ts` derives the legacy `role`
  string that course pages read.
- `orgs`: `"helixed"` and/or `"biobrawl"`. Decides which site shows the
  person. Missing `orgs` falls back to old behaviour; `[]` means neither site.
- Role `showOnBiobrawl` ("BioBrawl group" in Studio) decides the BioBrawl
  site's group headings only (`src/lib/team.ts` on `biobrawl`).
- `officer` (Leadership) and `pastMember` are separate booleans.

HelixEd About page: one grid with single-select filter chips (no tabs, no
"All" chip), in `src/lib/components/about/TeamSection.svelte`.

## Commands

```
npm run dev       # MUST be port 5173: Sanity's CORS allows that origin, others 500
npm run check     # svelte-check, must be 0 errors
npm run build
npm test          # biobrawl branch only
```

- On Windows, `npm run build` on `biobrawl` fails at the Vercel adapter's
  symlink step (EPERM). The Vite bundle step before it is the real check.
- The `archive` CI job on `biobrawl` fails on an existing
  `verify-offline.mjs` assertion (a `https://www.helix-ed.org` link). It's
  unrelated to most changes; check the log says that before ignoring it.
- To look at a page: the connected Chrome may be on another machine and unable
  to reach `localhost`; headless Edge on this PC works
  (`msedge --headless=new --screenshot=... --window-size=1440,1900 URL`).

## Production data

Changing Sanity documents changes the live sites. Write a migration script
(`npx sanity exec <script> --with-user-token` from the Studio repo), **dry run
by default**, show the user the plan, and apply only with their explicit OK.
Prefer additive changes; clear old fields only after both live sites run code
that no longer reads them (check the deployed bundle, not just the merge).
