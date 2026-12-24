# Site review findings

Reviewed 2026-12-23 at commit `6801cb4`.
The fixes were made on 2026-12-23, and the Status column shows where each item stands.
The descriptions below record what was found before the fixes.
Items are ordered by how much they affect readers, and each has an ID so it can be picked up on its own.
`ROADMAP.md` remains the source of truth, so promote accepted items there before starting non-trivial work.

## Summary

The foundation is sound.
The main problems are damaged article content, a search display bug, and documentation that no longer matches reality.

| ID | Priority | Finding | Size | Status |
|---|---|---|---|---|
| [A1](#a1-six-transcripts-are-cut-off-mid-sentence) | P1 | Six transcripts are cut off mid-sentence | Medium | Open: needs source text |
| [A2](#a2-62-articles-show--in-the-byline) | P1 | 62 articles show `???` in the byline | Small | Fixed |
| [A3](#a3-search-results-are-garbled-for-common-queries) | P1 | Search results are garbled for queries such as "kali ma" | Small | Fixed |
| [A4](#a4-search-misses-diacritics-and-shows-raw-html-codes) | P1 | Search misses diacritics and shows raw HTML codes | Small | Fixed |
| [A5](#a5-translation-leftovers-in-transcripts) | P2 | Translation leftovers in transcripts | Small | Fixed, except nine that need an owner decision |
| [B1](#b1-the-page-pulls-readers-back-after-an-in-page-link) | P2 | The homepage pulls readers back after an in-page link | Small | Fixed |
| [B2](#b2-wrong-or-outdated-facts-in-page-copy) | P2 | Wrong or outdated facts in page copy | Small | Fixed |
| [B3](#b3-one-teacher-has-two-name-spellings) | P2 | One teacher has two name spellings | Medium | Fixed |
| [B4](#b4-browser-translation-is-switched-off-on-most-pages) | P2 | Browser translation is switched off on most pages | Small | Closed: intentional |
| [B5](#b5-three-tag-pages-are-about-870-kb-each) | P2 | Three tag pages are about 870 KB each | Medium | Fixed |
| [B6](#b6-unescaped-text-breaks-html-attributes) | P2 | Unescaped text breaks HTML attributes | Small | Fixed |
| [B7](#b7-other-article-markup-problems) | P2 | Other article markup problems | Medium | Fixed, except the six A1 articles |
| [B8](#b8-social-previews-on-hub-pages-use-portrait-images) | P2 | Social previews on hub pages use portrait images | Small | Fixed |
| [B9](#b9-structured-data-never-reports-an-update) | P2 | Structured data never reports an update | Small | Fixed |
| [B10](#b10-radio-player-status-and-resume) | P2 | Radio player status and resume | Small | Fixed |
| [C1](#c1-the-build-uses-an-unsupported-nodejs-version) | P2 | The build uses an unsupported Node.js version | Small | Changed: needs a preview deploy |
| [C2](#c2-dependency-advisories) | P2 | Dependency advisories | Small | Fixed |
| [C3](#c3-security-headers) | P2 | Security headers | Small | Fixed |
| [C4](#c4-ci-does-not-catch-the-problems-found-here) | P2 | CI does not catch the problems found here | Medium | Fixed |
| [C5](#c5-main-is-unprotected-and-actions-use-moving-tags) | P2 | `main` is unprotected and Actions use moving tags | Small | Actions pinned; branch protection open |
| [D1](#d1-documentation-did-not-follow-agentsmd-rule-9) | P2 | Documentation did not follow AGENTS.md rule 9 | Small | Fixed |
| [D2](#d2-stats-claims-a-protection-that-does-not-exist) | P2 | `/stats/` claims a protection that does not exist | Small | Fixed: page kept, data fetch removed |
| [D3](#d3-weekly-report-follow-up-items-never-expire) | P2 | Weekly report follow-up items never expire | Small | Fixed |
| [D4](#d4-weekly-report-measures-days-from-before-the-change) | P2 | Weekly report measures days from before the change | Small | Fixed |
| [D5](#d5-weekly-report-can-queue-the-same-work-twice) | P3 | Weekly report can queue the same work twice | Small | Fixed |
| [D6](#d6-a-batch-command-edits-and-commits-articles-without-review) | P2 | A batch command edits and commits articles without review | Small | Fixed: `auto` and `run --apply` removed |
| [E1](#e1-cleanup) | P3 | Cleanup | Small each | Fixed |

## Scope and submodules

This repository has no git submodules.
There is no `.gitmodules` file, and the index contains no submodule entries.
I read "submodules" as the internal modules and reviewed these:

- `lib/`, `lib/analytics/`, `scripts/`, `_data/`, and `.agents/skills/transcript-context/`.
- `.github/workflows/`, `.husky/`, and the hosting files `_headers` and `_redirects`.
- The page templates, `script.js`, and the stylesheets.

Not reviewed:

- The source code of the MANTRINI app, the calendar, the radio server, and the names sites. I only checked that the linked URLs respond.
- The private reports repository.
- The theological, historical, or translation accuracy of any article.
- The 1,125 YouTube links, which were not checked for removed videos.
- `scripts/generate-og.js`, `scripts/optimize-images.js`, and `scripts/fetch-fonts.js`. I ran their `--check` modes but did not read them line by line.

## What is already good

- The build succeeds and writes 3,551 files.
- All 40 unit tests and all 69 browser tests pass.
- There are no broken internal links or anchors across 3,539 built pages.
- Every page has one `<h1>`, a correct canonical URL, and valid JSON-LD.
- Titles and descriptions are unique across all 1,281 indexable pages, and the sitemap matches those pages exactly.
- An accessibility scan of 15 pages at mobile width found only three issues, listed in B7 and E1.
- No page tested scrolled sideways at mobile width.
- All six ebook PDFs, the radio stream, and the linked sister sites respond.
- Social cards, fonts, image derivatives, and minified files are all current.
- Pattern searches found no API keys or tokens in the current files outside `articles/`, and no private keys in git history.

## A. Content and search

### A1. Six transcripts are cut off mid-sentence

These articles stop partway through, and readers get no sign that text is missing.
Two of them stop inside an HTML tag, which also pulls the glossary box into the last speaker's block.

| # | Article | File in `articles/` | Source video | Video length | Words we have | Last words we have |
|---|---|---|---|---|---|---|
| 1 | When Ma Tara Fell Ill: Bama Deb and the Herbal Tonic | `does-the-mother-of-the-earth-get-sick-guru-shyama-khyapa-explains.md` | [Bengali video](https://www.youtube.com/watch?v=VCokxdfDtLM) | 19:30 | 299 | "Someone can do it with just a single strand" |
| 2 | Can a Guru's Blessing Restore Sight? Shyama Khyapa's Answer | `self-knowledge-atmagyan-who-am-i-guru-shyama-khyapa-on-the-path-to-truth.md` | [Bengali video](https://www.youtube.com/watch?v=UplgMgeRHo4) | 19:15 | 111 | Devotee: "No, Gurudev." |
| 3 | Solar Storms and the End of an Era: Guru Shyama Khyapa's 2021 Predictions | `solar-storms-and-the-end-of-an-era-guru-shyama-khyapas-2021-predictions.md` | [Bengali video](https://www.youtube.com/watch?v=XAKwzHkeSnw) | 29:18 | 181 | "These possibilities cannot be ruled out" |
| 4 | The Earth's Rotation and the Coming Pralaya: Guru Shyama Khyapa's Prophecy | `the-earths-rotation-and-the-coming-pralaya-guru-shyama-khyapas-prophecy.md` | [Bengali video](https://www.youtube.com/watch?v=WzGJfML1h5A) | 20:45 | 168 | "the Earth's rotation has increased. Now, if the" |
| 5 | Who Was Balak Brahmachari? Guru Shyama Khyapa Explains | `the-life-and-vedic-vision-of-balak-brahmachari-guru-shyama-khyapas-insights.md` | [Bengali video](https://www.youtube.com/watch?v=y65sxNxBwaE) | 25:42 | 151 | "his uncle was Bhagabati Thakur. On" |
| 6 | The Messenger of Death: Guru Shyama Khyapa on the Moon's Shifting Orbit | `the-messenger-of-death-guru-shyama-khyapa-on-the-moons-shifting-orbit.md` | [Bengali video](https://www.youtube.com/watch?v=x_s6Js7N8O0) | 17:13 | 139 | Devotee: "Even in India, China, and Japan, it's the same." |

Git history shows all six were already cut when first committed in March 2026, so the missing text cannot be recovered from this repository.

The transcripts are far shorter than their videos, so they were probably never transcribed in full.
All six videos were online on 2026-12-23.

**Fix:** Recover the text from the original transcripts or the source videos.
Check the whole video, not only the last sentence, because most of each talk appears to be missing.
After fixing an article, remove it from `KNOWN_MARKUP_ISSUES` in `scripts/check-content.js`.
Do not write replacement text.
If the source is not available soon, close the open tags and add a short editor's note saying the transcript is incomplete.

**Related:** `money-is-useless-guru-shyama-khyapa.md` has a complete transcript, but its closing "Spiritual Insight" box ends with "explaining why \".
The full sentence is in that article's `description` field.

### A2. 62 articles show `???` in the byline

The page shows, for example, "By ??? Gupta Sadhak Shyama Khyapa".
The speaking-head emoji was lost to a text encoding problem around 16-17 March 2026.
The same `???` appears in the author name given to search engines.

- 38 files have `??? Gupta Sadhak Shyama Khyapa`.
- 24 files have `??? Shri Praveen Radhakrishna`.
- One further file uses an ear emoji instead of the speaking head.

List the files with `grep -lE '^author:.*\?\?\?' articles/*.md`.

**Fix:** Remove emoji from `author` and let `_includes/article.liquid` add the icon.
That also removes the hard-coded topic list that currently decides which icon to show.
The smaller alternative is to replace `???` with the emoji in the 62 files.
Run `npm run og:check` afterwards.

### A3. Search results are garbled for common queries

Searching "kali ma" shows titles such as `<mark>Kalimark> and Maha<mark>kalimark>`.
In a browser test, 57 of the 60 results shown were damaged.
"shiva mark" damaged all 60, and "bhairava a" damaged 56.
"ma kali" looks almost normal, which is probably why this went unnoticed.

**Cause:** `highlight()` in `search.liquid` adds `<mark>` tags one search word at a time.
The second word then matches letters inside the tags added for the first.

**Fix:** Build one pattern from all the words, apply it once to the original text, and escape each piece as it is added.
Sort longer words first.
Add a browser test for "kali ma".

### A4. Search misses diacritics and shows raw HTML codes

- "kālī" returns 4 results, while "kali" returns 549.
- The body text of 249 articles contains codes such as `&quot;`, which can appear literally in result excerpts.

**Fix:** In `search.liquid`, normalise both the query and the text with `normalize('NFD')` and remove the combining marks.
Limit this to Latin text so Devanagari vowel signs are not removed.
In `cleanText()` in `lib/articleIndex.js`, decode HTML entities after removing tags.

### A5. Translation leftovers in transcripts

Found while checking the live site after the first fixes.

- 46 articles showed `??` before "Watch Original Video". Fixed.
- 21 transcripts contained a note from the translation tool, shown as a Narrator line. Removed. No spoken words changed.
- One article had a garbled Bengali video title. Restored from YouTube.

`npm run check:content` now catches these.

Nine more transcripts open with a Narrator line that mixes such a note with a real description of the talk.
They are unchanged until the owner decides:

- `ashtami-initiations-gurudev-blesses-disciples-across-india.md`
- `mayukh-das-meets-guru-shyama-khyapa-devotion-over-money-temple-service.md`
- `nilanjan-nandy-shantikunj-shyama-sangeet-conversation.md`
- `predictions-for-2021-guru-shyama-khyapas-warning-of-a-terrifying-year.md`
- `prophecies-final-war-five-mighty-heroes-bhabishya-malika.md`
- `prophecy-new-bengali-year-kalki-avatar-mahapralay-2024.md`
- `shanti-highest-peace-gurudev-social-unrest-unity.md`
- `tara-baba-rajpur-cremation-ground-sanatan-dharma-yagya-world-peace.md`
- `the-sorrow-of-subjugation-gurudev-on-indias-thieves-independence.md`

## B. Pages and reader experience

### B1. The page pulls readers back after an in-page link

After clicking a link such as "Recently Added" on the homepage, the page repeats the scroll at 350, 900, and 1,600 ms.
In a test, a reader who had moved 500 px further down was pulled back to the starting point.

**Fix:** In `scrollToAnchorTarget()` in `script.js`, cancel the remaining corrections on the first `wheel`, `touchstart`, or `keydown`.
Use an instant scroll when the reader prefers reduced motion.
Run `python minify-js.py` afterwards.

### B2. Wrong or outdated facts in page copy

| Location | Current text | Should be |
|---|---|---|
| `topics.liquid:5` and `:32` | 1,205 articles | 1,213, from the live count |
| `about.liquid:173` | 1,205 articles | 1,213, from the live count |
| `index.html:1710` | 45 sacred images | 44, from the live count |

**Fix:** Use `{{ collections.articles | size | commafy }}` and `{{ galleryImages | size }}`, as the colophon does.
The count in the `topics.liquid` frontmatter cannot use the template value directly, so reword it without a number.

### B3. One teacher has two name spellings

The homepage, About, and Radio pages mostly say "Shri Praveen Radhakrishnan".
All 105 article bylines, the matching tag, and `index.html:1805` say "Radhakrishna".
The README uses a third form, "RadhaKrishnan".
Mixed spellings also make it harder for search engines to connect the pages to one person.

**Fix:** The owner confirms the correct spelling, then it is applied to bylines, tags, and page copy.
Tag changes need redirects in `_redirects`.
Transcript bodies should stay as they are unless the owner asks otherwise.

### B4. Browser translation is switched off on most pages

The homepage and every page using `_includes/base.liquid` include `<meta name="google" content="notranslate">`.
That covers 2,326 pages, including Ebooks, About, Topics, and Glossary.
Article pages do not have it.
A Hindi or Bengali reader is therefore not offered a translation of the pages that explain the site.

**Fix:** Remove the tag unless it was a deliberate choice.
To protect mantras and names, put `translate="no"` on those elements instead.

### B5. Three tag pages are about 870 KB each

The tags "Guru Baba Shyama Khyapa", "Smashana Bhairava", and "Gupta Sadhak Shyamakhyapa" are each on more than 900 articles.
Each tag page lists every article, giving about 7,600 page elements in the one measured.
These tags do little to help a reader narrow down a topic.

Separately, 1,678 of the 2,347 tags are used only once.

**Fix:** Split large tag pages into pages of 50, or redirect these three to a teacher or topic page.

### B6. Unescaped text breaks HTML attributes

`articles/index.liquid:510` puts descriptions into `data-*` attributes without escaping quotation marks.
This currently produces broken HTML on `/articles/4/` and `/articles/25/`.
Nothing reads these attributes any more.

**Fix:** Delete the four `data-*` attributes.
Add `| attrEscape` to `article:tag` in `_includes/article.liquid`, which has the same weakness.

### B7. Other article markup problems

- 21 articles have unequal numbers of opening and closing `<div>` or `<span>` tags. Six of these are covered by A1. An extra closing tag can end the article panel early.
- 288 pages skip a heading level, for example from `<h1>` to `<h3>`. This mainly affects screen reader users.
- 58 articles have a `readingTime` that looks wrong by a factor of 2.5 or more. For example, one article of about 430 words says 7 minutes.

**Status:** Reading time is counted at build time.
The tags in 15 transcripts were repaired with the owner's approval, and a word-by-word comparison confirmed the text is unchanged.
Heading levels are corrected at build time by `lib/headingLevels.js`, without editing the articles.

**Fix:** Repair the unbalanced tags with the owner's approval, checking that the visible text is unchanged.
Calculate reading time at build time instead of storing it.

### B8. Social previews on hub pages use portrait images

Article pages have proper 1200x630 cards.
The homepage shares a 512x676 portrait image.
About, Ebooks, Glossary, the article archive, Topics, and all eight topic pages use the 505x748 Bama Khepa portrait.
Social apps crop these to a narrow band, which can cut off the face.

**Fix:** Extend `scripts/generate-og.js` to make cards for these pages.

### B9. Structured data never reports an update

In `_includes/article.liquid`, `dateModified` is always the same as `datePublished`.
The sitemap already uses the real last-changed date from `_data/gitLastmod.js`.

**Fix:** Use that same date for `dateModified`.
Also remove the fixed `build-version` value of `1.0` and the `build-date` tag, which actually holds the publish date.

### B10. Radio player status and resume

These come from reading `radio.liquid` and were not tested against the live stream.

- After pausing, the status changes from "Paused" back to "Live now" within 15 seconds.
- Pressing play after a pause may continue from old buffered audio instead of the live broadcast.
- The play button is disabled while connecting, so a reader cannot cancel a slow connection.

**Fix:** Track a "paused by the reader" state, reload the stream address on resume, and keep the button active while connecting.

## C. Build, hosting, and security

### C1. The build uses an unsupported Node.js version

`.node-version` is 18, which stopped receiving security fixes in April 2025.
The installed `sharp` package requires Node 20.9 or newer.

**Fix:** Move to Node 24 and confirm that Cloudflare Pages builds with it on a preview deployment.
Update `README.md` and `CONTRIBUTING.md` too.
The README also says Eleventy v2, but the site uses v3.

### C2. Dependency advisories

`npm audit` reports 8 high and 3 moderate advisories.
They affect build tools, not code sent to readers, so the practical risk is low.

**Fix:** Run `npm audit fix`, which covers everything except `satori`.
**Status:** `npm audit` reports no advisories.
`satori` 0.67.1 visibly changes the cards, so it stays at 0.63.2 with a patched `fflate` set through npm `overrides`.

Upgrade `satori` separately and compare the generated social cards.
If the cards change, bump `CARD_VERSION`.

### C3. Security headers

- The live site does not send `Strict-Transport-Security`.
- There is no `Permissions-Policy`.
- The content security policy allows scripts, styles, and fonts from `cdnjs.cloudflare.com`. The only remaining reference is an unused Font Awesome rule at `styles.css:54`.
- `X-XSS-Protection` is obsolete.

**Fix:** Remove the Font Awesome rule, then remove `cdnjs.cloudflare.com` from the policy.
Add `object-src 'none'`, `base-uri 'self'`, and `frame-ancestors 'none'`.
Start `Strict-Transport-Security` with a short duration, and do not add `includeSubDomains` until every subdomain is confirmed to be HTTPS only.

The Kanda Sasti article embeds a standard YouTube player.
Switching it to `youtube-nocookie.com` would fit the site's no-tracking statement better.

### C4. CI does not catch the problems found here

All tests passed despite A1, A2, A3, and B6.

**Fix:** Add these checks to `.github/workflows/validation.yml`:

- Fail when an article ends inside a tag, has unbalanced tags, or contains `???`.
- Fail when built HTML has malformed attributes.
- Run `og:check`, `images:check`, and `fonts:check`.
- Rebuild the minified files and fail if they differ from the committed ones.
- Test search with several words, diacritics, and quotation marks.

### C5. `main` is unprotected and Actions use moving tags

GitHub reports no branch protection on `main`, and a push to `main` deploys the site.
Workflows use tags such as `actions/checkout@v4` and the third-party `lycheeverse/lychee-action@v2`, which can change without notice.

**Fix:** Require the `validation` checks before merging, and pin Actions to full commit hashes.

## D. Analytics and automation modules

### D1. Documentation did not follow AGENTS.md rule 9

`AGENTS.md` rule 9 says report data must never be committed here.
Some documentation files did not follow that rule.
No password or key was found.

**Fix:** Remove the figures from the documentation.

### D2. `/stats/` claims a protection that does not exist

Comments in `_headers`, `robots.txt`, `sitemap.liquid`, and `stats.liquid` say Cloudflare Access protects `/stats/`.
The roadmap cancelled that protection, and the page is publicly reachable.
It is empty today and only shows setup instructions.
However, `npm run build` still fetches the dashboard, so adding storage credentials to Cloudflare Pages would publish private traffic data.

**Fix:** Remove the dashboard fetch from both build commands, and remove the page or its data display.
At minimum, correct the comments.
Also remove the unused "Refresh /stats/" step in `analytics.yml`.

### D3. Weekly report follow-up items never expire

Finished items should drop off after 56 days.
In a 30-week simulation, both test items were still listed at the end.

**Cause:** `buildFollowUp()` in `lib/analytics/report.js` resets `settledAt` to today on every run.

**Fix:** If an item already has `settledAt`, carry it forward unchanged until it expires.
Add a unit test that covers several weeks.

### D4. Weekly report measures days from before the change

An action is judged from 16 days after it is merged, but the figures cover the last 28 days.
The first result therefore includes about two weeks from before the change, and D3 then keeps recalculating it.

**Fix:** Count only the days after the change, and compare daily rates with an equally long earlier period.

### D5. Weekly report can queue the same work twice

Open actions from earlier weeks are added to new ones without checking for the same article.

**Fix:** Merge the two lists by article and keep the original opening date.

### D6. A batch command edits and commits articles without review

`npm run context:auto` drafts text with an AI model, inserts it into articles, and commits it with no human check.
This conflicts with the one-article-at-a-time rule in `AGENTS.md` rule 7 and with the main rules in `SKILL.md`.
The skill also refers to `SEO-UNPLUG/PHASE-4-BATCH.md`, which is now under `archive/`.

**Fix:** Remove the `auto` command and the `--apply` option on `run`, or require explicit confirmation for each article.

## E. Smaller items

### E1. Cleanup

- [x] Stop publishing `icons.css`, `CLS_FIXES.css`, and `performance-optimizations.css`. None is linked from the main pages checked.
- [x] Remove old homepage code from `script.js`: the old mobile menu, download logging, disabled parallax, and menu highlighting. Their target elements no longer exist.
- [x] Trim `styles.css`. About 75 of its 144 class names do not appear in the homepage or its script.
- [x] Remove the `/articles`, `/articles/2`, and `/articles/3` rules from `_redirects`. The live site already redirects these addresses without them.
- [x] Point four tag links directly at their topic pages. About 275 links currently go through a redirect.
- [x] Make code samples on `/radio/developers/` reachable by keyboard by adding `tabindex="0"` to the five scrolling blocks.
- [x] Print the copyright year at build time, because it is blank without JavaScript.
- [x] In `_data/gitLastmod.js`, detect a shallow clone with `git rev-parse --is-shallow-repository`. The current check would give wrong dates for a partial history of two or more commits.
- [x] Review 41 articles whose topic page differs from their stated category. `scoreGroup()` lets keyword matches outweigh the chosen category.
- [x] Remove `git add README.md` from the pre-commit hook, because it can include unrelated README edits.
- [x] Fix the `--fixtures` example in `scripts/analytics-report.js`, which fails with "Unknown argument".
- [x] Shorten `ROADMAP.md` by moving completed verification logs to `archive/`. It is about 1,780 lines.

## Owner decisions (2026-12-23)

- **Submodules** meant the MANTRINI app and the calendar. Their source is in other repositories and is out of scope here.
- **B3:** The spelling is "Radhakrishnan".
- **B4:** Browser translation is off on purpose. No change.

- **B3:** The name is corrected inside the one transcript that had the old spelling.
- **B7:** Broken HTML tags in transcripts may be repaired if the words stay the same.
- **A1:** The owner will go back to the source videos. The six articles stay as they are until then.

## Still open

1. **A1:** The missing text of the six cut-off transcripts, listed with their source videos under A1.
2. **A5:** Whether to shorten or remove nine Narrator introductions.
3. **C5:** Branch protection for `main`, which is a GitHub setting.
4. **D1:** One follow-up decision for the owner.

After the changes are committed, run `npm run sitemap:dates` and commit `_data/articleLastmod.json`.

## How this was checked

- Ran `npm run build:test` and inspected `_site/` directly.
- Ran the unit tests, all browser tests, and the social card, font, and image checks. The browser tests used the existing build and a temporary configuration.
- Parsed all 3,539 built HTML pages for links, anchors, metadata, structured data, headings, and malformed attributes.
- Reproduced A3, A4, and B1 in Chromium, and D3 with a small script.
- Requested public pages and headers from the live site without changing anything.
