# SEO plan: BioBrawl and HelixEd

The working plan and log for search on both sites: `biobrawl.helix-ed.org`
(`biobrawl` branch) and `helix-ed.org` (`main` branch). SEO is ongoing work.
Read this before SEO changes, and add what you learn to the [log](#log).

**Goal:** when a student, parent or teacher searches for a biology competition,
they find BioBrawl, on our own site.

## Working rules

- **Check each month:** open Search Console, fill in [Measuring](#measuring),
  look for new searches we appear in, then pick one or two changes.
- **Don't judge too early.** Wait for about 100 impressions in 28 days before
  judging a search, and 200 before judging a title by its clicks. January 2027
  numbers will be noisy because Google announced a core update for that month.
- **Keep addresses permanent.** No year in a new page's URL. Update the page.
- **Publish original pages only.** Copies with the grade level swapped don't help.
- **Protect the competition.** Practice questions come from 2024 and 2025 only,
  checked against the live question bank. Nothing from an unreleased case goes on
  a page or in this repo. The sample case on the site is invented.
- **Keep team and student counts private** (decided 2026-12-24).
- **Never reword a person's quote without asking them.** Put search phrases in
  headings and body text.
- Links: no buying, no trading prizes for links, no mass posting. Sponsor links
  use `rel="sponsored"`.

## Which page targets which search

| Search | Page | Google, 2026-12-24 | 2026-12-25 |
|---|---|---|---|
| biobrawl | `/` | 1 | 1 |
| online biology competition (middle/high school) | `/` | Not on page 1 | Not on page 1 |
| biology competition | `/` | Not on page 1 | Not checked |
| biology bowl | `/` | Not on page 1 | Not checked |
| biology case competition for high school | `/biology-case-competition` | About 17 | 1 (4 without "for") |
| middle school biology case competition | `/biology-case-competition` | 8 | 4 |
| biotech case competition high school | `/biology-case-competition` | Not on page 1 | 4 |
| biology buzzer competition | `/practice` | 3 | 1 (homepage) and 6 |
| biology bowl practice questions | `/practice` | Not checked | Not on page 1 |
| online summer biology class | HelixEd `/courses/biology` | Not checked | Not checked |

Positions are one signed-out-style search each (`pws=0`), so treat them as rough.
Before 2026-12-24 the phrase "case competition" was on none of our pages.
"Biology competition" is very hard: many results are about species competing.

**Don't target:** "free" (there is a deposit), healthcare or general business
cases, or California only.

## Similar competitions

Checked 2026-12-23. Recheck each season and before publishing a comparison.

| Competition | Who | Format | Business or investment case |
|---|---|---|---|
| [BioLeague](https://biocat-7t8.pages.dev/compete) | Middle and high school, teams of 1–4 | Exam, biology case study, Science Bowl-style final | No |
| [National Biology Bowl](https://www.nationalbiologybowl.org/home) | Middle school, teams of 4–5 | Online quiz bowl with buzzers | No |
| [International Biology Bowl](https://biologybowl.org/competition/) | High school, teams of 2–4 | Written exam, then buzzer semifinal | No |
| [National Biology Bee](https://www.iacompetitions.com/biology/) | Grade 8 and under, individual | Exam, then buzzer nationals | No |
| [National Science Bowl](https://science.osti.gov/wdts/nsb/About) | Middle and high school, teams of 4–5 | Buzzer, all sciences and math | No |
| [BioEHSC (Berkeley)](https://bioehs.studentorg.berkeley.edu/bioehsc/requirements/) | High school, teams of 4–5 | Bioengineering design and investor-style pitch | Partly |
| [HSA Case Competition](https://highschoolcasecomp.org/) | High school, individual | Business case and video pitch | Yes, not biotech |
| [CaseCatalyst](https://www.casecatalyst.org/) | High school, teams | Four-week startup case | Yes, not biotech |

The site says "No other competition for middle and high schoolers has both." We
found nothing that contradicts it, but it can't be proven. "We know of no other
competition..." is safer. **Do not claim** to be the only biology competition, the
only biotech case, or the only buzzer round plus a case.

## To do

### Now, for the January 9 deadline

New pages are unlikely to rank in two weeks. Direct outreach matters more.

- [x] Search Console: both sitemaps submitted and read. `/biology-case-competition`
      and `/practice` are indexed (crawled 2026-12-24).
- [x] Zeffy listing: fee and January 3 time (1–3 PM PT) now match the site, and
      checkout asks "How did you hear about BioBrawl?" (optional).
- [ ] Zeffy: delete the old public "Not Use Sample only" listing. It is already
      closed, and deleting is the only way to take the page down.
- [ ] Follow up on the listing sites and articles contacted December 24–25.
- [ ] Send teachers and clubs the practice page.

### After the event

- [ ] Update dates, then recap 2027 on its results page. The results template
      prints team and student counts for snapshot years; hide them first.
- [ ] Middle school page, once there is real middle school material for it.
- [ ] Comparison guide to biology competitions, with BioBrawl as one entry.
- [ ] FAQ in Sanity: Is it a case competition? Is it like Science Bowl? Can middle
      schoolers join? How is it different from USABO? (needs an OK: live data)
- [ ] Ask schools, Berkeley groups, speakers and sponsors for a link.
- [ ] Bing Webmaster Tools and IndexNow.

### HelixEd site

- [x] Link the homepage and biology class pages to `/biology-case-competition` and
      `/practice`, using those search phrases as the link text.
- [x] Redirect old addresses that return 404, such as `/bio-brawl` (PR #57, checked
      live 2026-12-26). `/register` was never a page on helix-ed.org, so it is left out.
- [x] Permanent course pages such as `/courses/biology` (PR #57, live 2026-12-26).
      Class addresses change every year, so each season started over.
- [ ] Check in Search Console that the six course pages are indexed (requested
      2026-12-26; look again around December 29). On 2026-12-27 none were: see the log.
- [ ] Descriptive links to BioBrawl, such as "BioBrawl online biology competition".
- [ ] Choose "HelixEd" or "Helix-Ed" everywhere.
- [ ] Check the application link on `/recruiting`; it returned a 401 to our audit.

### Skip

Meta keywords, more event markup (Google doesn't show online-only events), more
FAQ markup (retired May 2026), `llms.txt`, moving off the subdomain.

## Listing sites

Current status is in the team's private BioBrawl SEO Tracker sheet, not here. The
Status columns below are the starting point from 2026-12-24.

| Site | How | Notes | Status |
|---|---|---|---|
| [StudentCompetitions](https://studentcompetitions.com/submit-competition) | Form | Free only for free-to-enter events; ask how a refunded deposit counts. Paid is $129+ | [Live](https://studentcompetitions.com/competitions/biobrawl-2027) 2026-12-26 |
| [EC Finder](https://www.ecfinder.org) | "Submit opportunities" | Lists 27 biology competitions | Not sent |
| [Pathways to Science](https://pathwaystoscience.org/programform.aspx) | Form | | Not sent |
| [TeenLife](https://www.teenlife.com/add-your-free-listing/) | Free listing form | Blocked one of our two checks | Not sent |
| [HSC event calendar](https://www.hsc.org/event-calendar) | Form linked on page | Homeschool families | Not sent |
| [EduAvenues](https://www.eduavenues.com/contact) | Contact form | Lists a case competition already | Not sent |
| [Davidson Gifted](https://www.davidsongifted.org/contact-us/) | Contact form | Competition list | Not sent |
| Eventbrite | Account needed | | Not sent |
| [Bay Area Science](https://www.bayareascience.org) | Submit an event | Also has the SciSchmooze newsletter | [Live](https://www.bayareascience.org/calendar/index.php?eID=41945) 2026-12-27 |

NAQT isn't a fit. TheHomeSchoolMom only takes in-person events.

## Articles to pitch

None of these list BioBrawl. One message per site.

| Site | Contact | Status |
|---|---|---|
| Lumiere (three articles, one includes case competitions) | [Contact](https://www.lumiere-education.com/contact) | Not sent |
| Aralia | [Contact](https://www.aralia.com/contact-us/) | Not sent |
| AdmissionSight | [Contact](https://admissionsight.com/contact/) | Not sent |
| Pioneer Academics | [Contact](https://apply.pioneeracademics.com/register/contactus) | Not sent |
| Inspirit AI | [Contact](https://inspiritai.com/contact) | Not sent |
| Veritas AI (its list is of free competitions) | [Contact](https://www.veritasai.com/contact-us) | Not sent |

## Measuring

Search Console, **Performance > Search results**, last 28 days. Filter by page to
separate the two sites.

| Measure | Jan 2027 | Feb | Mar | Jun | Oct |
|---|---|---|---|---|---|
| BioBrawl clicks | | | | | |
| BioBrawl impressions | | | | | |
| Position: "online biology competition" | | | | | |
| Position: "biology case competition" | | | | | |
| Position: "biology bowl" | | | | | |
| HelixEd clicks | | | | | |

## Log

Newest first: what changed, what we saw, what we learned.

- **2026-12-27:** Google emailed that helix-ed.org pages are "Excluded by 'noindex' tag" and
  "Page with redirect". The report had 29 pages indexed and 20 not.
  - **Real fault:** `/courses/math` and `/courses/computer-science`. HelixEd pages asked
    Sanity for their data a second time in the browser. When that failed, the finished page
    was replaced by the error page, which has `noindex`, and Google obeyed it. Blocking
    Sanity in a test browser reproduced it on `/enroll`, `/about-us`, and the course and
    class pages. HelixEd PR #61 loads the data on the server only.
    The BioBrawl site makes no such request and passed the same test.
  - **Correct as they are:** four `score.biobrawl` pages (private app) and five redirects
    (http, www and an old address).
  - **Google's choice:** the other four course pages, three old physics addresses and
    `/results/2024` were crawled but not indexed. `/recruiting` has not been crawled yet.
  - **Lesson:** a plain download of a page can look fine while Google sees something else,
    because Google also runs the page's scripts. Test in a browser with data requests blocked.
- **2026-12-27:** BioBrawl is on the
  [Bay Area Science calendar](https://www.bayareascience.org/calendar/index.php?eID=41945),
  and its SciSchmooze newsletter planned to mention us. The page can be indexed and is not
  `nofollow`, but the link goes through a temporary (302) redirect, so expect visitors more
  than a ranking gain.
- **2026-12-27:** Research. Google retired the Course info result in 2025, but Course list is
  still supported and `/enroll` already has that markup. Past-season class pages: keep them
  while families use them, and redirect them to the subject page if not. A core update is
  announced for January 2027, so don't react to rankings while it runs.
- **2026-12-26:** BioBrawl is live on
  [StudentCompetitions](https://studentcompetitions.com/competitions/biobrawl-2027) and
  [High School Opportunity](https://highschoolopportunity.org/opportunities/helixed-biobrawl),
  our first outside listings. High School Opportunity links to us normally.
  StudentCompetitions uses a `nofollow` redirect, so expect visitors from it more than
  a ranking gain.
- **2026-12-26:** Practice page title and heading changed from "Biology Buzzer Practice
  Questions" to "Biology Bowl Practice Questions", because the page was not on page 1 for
  "biology bowl practice questions" and neither line used the phrase. "Buzzer" stays in
  the intro and description. Watch "biology buzzer competition" (6th for this page on
  December 25) for a drop.
- **2026-12-26:** HelixEd PR #57 is live: one permanent page per subject at
  `/courses/<subject>`, and old addresses redirect to the matching page. Asked Search
  Console to index all six, and to crawl the retitled practice page again. The site-wide
  indexing report was still processing.
- **2026-12-25:** Full review of both sites. The new pages were indexed within a day, and
  "biology case competition", "biotech case competition" and "biology buzzer competition"
  all moved up (table above; one search each, so rough). Broad searches such as "online
  biology competition" did not move. Exact-match pages work for us on narrow searches.
  Search Console lists no outside links to the BioBrawl site at all, only to HelixEd, so
  links are the main gap, not page length or technical setup. The technical audit found
  nothing that blocks crawling or indexing.
- **2026-12-25:** Workshop agenda on About, the homepage dates and the FAQ now match the
  Information Document: January 3 moved to 1–3 PM PT, and both days have buzzer practice.
- **2026-12-25:** HelixEd site: `/about` now redirects permanently to `/about-us` (it was
  a 404), and missing pages get a designed, noindex 404 page.
- **2026-12-25:** Removed the two founder quotes from About at Ivan's request. The
  "Why we built BioBrawl" heading and paragraph stay, so the search phrases do too.
- **2026-12-24:** Added `/biology-case-competition` with an invented biotech
  sample case (six interactive exhibits, then a decision) and `/practice` with
  clickable questions. The first draft was plain text in a narrow column, and
  Ivan sent it back: new pages need the site's cards, interaction and full width. Put "case competition" and "online biology competition" on the
  homepage. Added site-name markup, both pages to the sitemap, and a redirect from
  the 2025 rules PDF, which Google still showed. Fonts went from about 1.2 MB
  preloaded to 75 KB. Recorded the starting positions above.
- **2026-12-23:** Google Search Console set up. Homepage title, H1 and description
  rewritten, share image added, About retitled. Google showed the new title within
  a day.
