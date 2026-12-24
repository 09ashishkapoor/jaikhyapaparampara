# Roadmap verification log

Moved from `ROADMAP.md` on 2026-12-23. These are records of finished checks, not instructions.
Links and line references are as they were when each entry was written.

**Verification for the shipped items (2026-11-16):**

- `npm run build:test` succeeds; `_site/images/og/` contains 1,205 JPEGs.
- All 1,205 article pages emit an absolute `og:image` at
  `https://jaikhyapaparampara.com/images/og/<slug>.jpg` that exists on disk and
  is 1200×630; `twitter:image` matches.
- All nine feeds parse as Atom 1.0, contain no unescaped `&`, use absolute
  canonical entry IDs, and topic feeds contain only their topic's articles.
- `_site/AGENTS` and `_site/ROADMAP` do not exist; feeds are not in the sitemap.
- No Google Analytics anywhere: all 3,523 built HTML files contain no
  `googletagmanager`, `google-analytics`, `G-KCVSN3F2DL`, or `gtag(` reference.
  The CSP lists neither host and does list the Cloudflare Web Analytics beacon
  host (`static.cloudflareinsights.com`).
- `/stats/` builds with `noindex, nofollow`, is absent from `sitemap.xml`, is
  disallowed in `robots.txt`, is linked from no public page, and carries the
  `X-Robots-Tag` / `Cache-Control: private` header block.
- `npm run test:analytics` passes 11 tests, including the AWS SigV4
  `get-vanilla` conformance vector, the live-sitemap fallback, and a full
  fixture pull. A second fixture run writes zero raw objects (idempotent upsert).
- Both the empty `/stats/` state (no `.analytics/dashboard.json`) and the demo
  state (`npm run analytics:fixtures`, 469 page loads / 21 clicks / one orphan)
  build and render.
- 18 targeted Playwright tests pass: the analytics smoke tests, indexing, feeds,
  and the three no-analytics-tag performance cases.
- `/article-index.json` is 736,116 bytes (0.70 MB; ~152 KB gzip, ~119 KB
  brotli), contains no `content` key, and is served to the homepage,
  `/articles/`, and the first search render.
- `/search-index.json` is 9,444,464 bytes (9.01 MB; ~3.24 MB gzip, ~2.33 MB
  brotli) with 1,205 `{url, content}` entries. It is fetched only after the
  metadata results render: with a 3-second artificial delay on that request, the
  panel shows `aria-busy="true"` and "searching article text…" with 60 results
  already visible, then settles to `aria-busy="false"` and a final count.
- Full-text queries work again, including body-only terms: "amnesia" 2,
  "gurubhyo namah" 124, "hunter unknowingly worshipped" 2; "zzzz" none. Body
  matches show an excerpt around the matched term.
- The homepage and `/articles/` fetch only `/article-index.json`; `/search/`
  fetches both. The search copy again promises full article text, and the
  original search-panel visual baselines were restored unchanged (no snapshot
  churn).
- 19 targeted Playwright tests pass: search accessibility, indexing, the search
  and gallery smoke flows, and all three visual surfaces.

**Verification for the analytics report (2026-11-16):**

- `npm run test:analytics` passes **20 tests**, nine of them report cases:
  thresholds, action ranking, exact query→page mapping, follow-up states,
  orphan rotation, and the reserved internal-linking slot.
- `npm run build:test` succeeds; no report artifact is published
  (`_site/reports`, `_site/.analytics` and `_site/ANALYTICS-DASHBOARD` are all
  absent) and `/stats/` still builds `noindex`.
- `analytics-report.yml` run `43848808672` is green in 23 s: tests, a live pull
  (including the new `querypage` dataset), clone of the private repository,
  report, commit and push.
- The private repository gained `reports/2026-11-16.md` and `.actions.json`.
  The first real window produced five actions: four SERP rewrites and one
  internal-linking action.
- The workflow no-ops when `REPORTS_REPO` is unset, and the write credential is
  a write-enabled deploy key scoped to the private repository.
- Public CI logs carry no traffic totals: both analytics workflows run the pull
  with `--quiet`.
- `npm run analytics:report` against the fixture store produces the same
  Markdown and JSON shapes, including a measured follow-up row for a
  previously merged action.

**Verification for Item 5 (2026-11-16):**

- `npm run build:test` succeeds; `_site/fonts/` contains the 12 woff2 files,
  `fonts.css`, and both OFL licences.
- All 3,522 built HTML files contain zero references to `fonts.googleapis.com` or
  `fonts.gstatic.com`, and all 3,522 link `/fonts/fonts.css`.
- `_site/_headers` CSP lists neither font host; production serves
  `/fonts/*.woff2` with `Cache-Control: public, max-age=31536000, immutable`,
  `Content-Type: font/woff2`.
- **Known edge behaviour (recorded 2026-11-16, after the first deploy):** the
  custom domain serves every CSS file as `public, max-age=300, must-revalidate`
  and ignores the `max-age=0` rule in `_headers` — `fonts/fonts.css` and
  `styles.min.css` both show 300 s, while the same file on
  `jaikhyapaparampara.pages.dev` honours `max-age=0`. This predates Item 5 (the
  `/styles.css` / `/styles.min.css` rules behaved the same way) and is harmless
  here: the woff2 URLs are versioned, so at worst a font update reaches returning
  visitors five minutes late. **Item 8 hit the same 300 s floor for any rule that
  tries to *lower* caching**; its `/*.webp` rule raises it, so it is applied as
  written — like the existing `/*.jpg`, `/*.png` and `/fonts/*.woff2` rules.
- In Chromium, an article page and the homepage request only same-origin
  `/fonts/*.woff2` files — seven of them on an IAST-heavy article (Latin +
  Latin-Extended, normal/italic/600/700) — and load Crimson Text and Philosopher.
- **Rendering is pixel-identical.** The article body was screenshotted twice: once
  with the self-hosted files, once with `/fonts/fonts.css` fulfilled from Google's
  CDN (same 7 gstatic files requested). Both PNGs are byte-identical
  (1,514,514 bytes), on the IAST-heavy Batuka Bhairava Kavacham page and on a
  sahasranama page where the Latin-Extended body face is used.
- Payload: `fonts.css` is 5,413 B (852 B gzip, 687 B brotli); the 12 woff2 files
  total 239 KB in the repo, of which a typical page downloads the three Latin
  faces it needs (67.9 KB) — the same files Google was serving, minus the
  cross-origin connection setup.
- `npm run fonts:check` passes; `npm run validate` passes 33 tests, including the
  three new font tests and the four regenerated visual baselines.
- **Deployed to production 2026-11-16** (`main` at `fec9533`, build-version
  `1.261116.0402`). Verified on `https://jaikhyapaparampara.com`: `/fonts/fonts.css`
  200 `text/css`, a woff2 200 `font/woff2`; homepage and article HTML contain no
  Google font reference; the CSP response header lists neither host; a real
  Chromium load of `/` and an article page requests only same-origin
  `/fonts/*.woff2` and reports Crimson Text + Philosopher as `loaded`; the old
  `/.agents/skills/transcript-context/SKILL/` path now returns 404.

**Verification for Item 8 (2026-11-16):**

- `npm run images` succeeded on the first run (13 derivatives, 7.5 MB total) and
  the second run logged `viewers: all 13 current` — the cache makes it a no-op.
  `npm run images:check` reports `13 declared, 0 problem(s)` and `manifest: 187
  files`. `_data/cache/images-cache.json` is committed, like `og-cache.json`.
- Gallery masters are untouched: `git status` shows no modification under
  `images/gallery/` — only the 13 new files in `images/gallery/responsive/`.
  Every source dimension in `_data/galleryImages.js` matches the file on disk.
- Derived widths: 7 works at 2048 px (`bhairava_0344`, `kali_0113`, `kali_0249`,
  `kali_1542`, `kalika_1061`, `Ma_Tara_…_0126`, `shmashana_kali_0144`), 6 at native
  width (`Jai_Ma_Adya_Mahakali` 1212, `Jai_Ma_ShmashanaKalika` 1896,
  `Batukbhairava_1712` 1800, `kalika_0122` 2000, `shmashana_kali_0270` 1472,
  `adya_mahakali_0154` 1280). Encoded at WebP quality 80, which reproduces the
  existing variants to within ~10% of their bytes.
- `_site/gallery/index.html` has 44 tiles: 13 point `data-full` at a `viewer`
  derivative and 31 still point at the untouched master (the works whose largest
  variant was already under 1200 px — deliberately unchanged). Every `data-full`
  and `data-original` returns 200 with an `image/*` content type.
- In Chromium, `/gallery/#image-kali-0249` renders a 2048 px image from
  `/images/gallery/responsive/kali_0249-2048.webp`, and "View original" still
  points at the 5600 px master. Opening `#image-kalika-1061` (1.68 MB) starts no
  request for its 0.88 MB neighbour.
- Intrinsic dimensions: 3,522 built HTML files hold 188 `<img>` tags, of which 187
  now carry `width` and `height`; the exception is the lightbox placeholder
  (`<img id="lightbox-img" alt="" decoding="async" />`), which has no source until
  a tile is opened. Before Item 8, 122 of 127 article images had neither.
- The 108 `kalabhairava-name-*` floats had `style="width:100%;max-width:250px"` and
  no height declaration. Adding the attribute pair alone would have stretched them
  to 250×1596 (verified in Chromium), so the transform appends `height:auto` when
  a width constraint has no height declaration; the same page now renders
  250×420.9, matching the file's 948:1596 ratio.
- `_site/_headers` carries `/*.webp → Cache-Control: public, max-age=31536000,
  immutable`.
- **Deployed to production 2026-11-16** (`main` at `7f428f4`, build-version
  `1.261116.0458`). Verified on `https://jaikhyapaparampara.com`:
  `/images/gallery/responsive/kali_0249-2048.webp` returns 200 `image/webp` with
  `Cache-Control: public, max-age=31536000, immutable`, and the master
  `kali_0249.webp` now carries the same header (it was `max-age=300` before) — so
  the WebP rule is applied as written, not floored like the CSS rules; `/gallery/`
  at the edge already serves `data-full="…kali_0249-2048.webp"` across all 44
  tiles; a real Chromium load of `/gallery/#image-kali-0249` renders 2048×1665 from
  the derivative while "View original" still points at the 5600 px master; the
  float article renders 250×420.9 with `width="948" height="1596"`.
- `npm run test:unit` passes 20 tests (11 analytics + 9 new image-attribute
  cases); `npm run validate` passes 41 tests, including the eight new image smoke
  tests and the unchanged visual baselines.

**Verification for Item 7 (2026-11-16):**

- Article page sample (`/articles/kalabhairava-name-001-kala-bhairava-devaya/`):
  HTML 40.1 KB → **23.2 KB**, inline `<style>` 17.0 KB → **0**. One article still
  ships a 1.0 KB `<style>` block (Batuka Bhairava Kavacham) because that block is
  part of its Markdown — content, not layout.
- Inline CSS by page type, before → after: gallery 20.2 → 10.1 KB, search 15.0 →
  4.9 KB, about 13.5 → 3.4 KB, homepage 35.6 → 29.5 KB, topic hubs 5.4 KB,
  `/articles/` 9.7 KB (all page-specific and deliberate).
- `site.min.css` is 7,795 B (2,149 gzip / 1,803 brotli); `article.min.css` 7,804 B
  (1,949 / 1,612). Both are generated by `python minify-css.py` and committed.
  Re-running the minifier also rewrote `styles.min.css` 66,362 → 66,340 B — the
  committed file was slightly off the script's output.
- **Pixel proof.** Ten pages (home, two articles, gallery, search, about, ebooks,
  tags, article archive, glossary) were captured full-page at 1440×960 before and
  after the refactor. Nine are byte-identical. The gallery capture differed only
  because the "before" run screenshotted before its lazy images had loaded (blank
  tiles; identical 1440×12161 layout), and the committed `gallery-featured`
  baseline passes with images loaded.
- `npm run validate` passes **54 tests** (41 before + 13 new CSS tests), including
  the three unchanged visual baselines and the accessibility scan. `npm run
  test:unit` still passes 20.
- `_site/_headers` gives both bundles `public, max-age=3600`; every page emits an
  absolute `/site.min.css`, and the homepage's two remaining `styles.min.css`
  references are absolute too.
- **Deployed to production 2026-11-16** (`main` at `5e7661f`, build-version
  `1.261116.0550`). Verified on `https://jaikhyapaparampara.com`: both bundles
  return 200 `text/css; charset=utf-8` with `Cache-Control: public, max-age=3600`
  (raising the TTL is applied as written); the sampled article page serves 0 KB of
  inline CSS and links both sheets; the homepage links `/site.min.css` and the
  absolute `/styles.min.css` with 29.5 KB inline; gallery, search, about, the
  archive and topic hubs link only the shared sheet. In Chromium the article body
  renders `rgb(31, 11, 17)` at line-height 28.8 px with Philosopher headings and a
  sticky header, loading `fonts.css`, `site.min.css` and `article.min.css` with no
  console errors. The `validation` workflow is green on `ubuntu-24.04`.

**Verification for Item 6 (2026-11-16):**

- `_site/colophon/index.html` (17.5 KB) and `_site/changelog/index.html` (14.7 KB)
  build; the output count rose 3,534 → 3,536 files.
- Both pages: `robots: index, follow`, absolute canonical and `og:image`
  (`/images/gallery/responsive/Jai_Ma_Adya_Mahakali-1200.webp`), the full
  `layout: base` shell with the shared footer, a single `<h1>`, `/site.min.css`
  linked and no article bundle.
- Live counts render as `1,205 written articles`, `44 works in the gallery` and
  `8 topic paths`; nothing on the page is a hardcoded number that can drift.
- The changelog's `<time datetime>` sequence is `2026-11-16`, `2026-11-15`,
  `2026-10-22` — newest first and machine-readable — with headings running
  h1 → h2 (year) → h3 (date).
- Every footer (`/`, `/about/`, `/gallery/`, an article page) links both pages;
  `sitemap.xml` carries both `<loc>` entries; `llms.txt` lists both.
- Rendered in Chromium: Philosopher h1 at 46.4 px in `rgb(244,228,193)` on the
  `rgb(31,11,17)` temple background, footer and header unchanged.
- `npm run validate` passes **62 tests** (54 before + 6 new page tests + the two
  new URLs added to the shared-stylesheet check).
- **Deployed to production 2026-11-16** (`main` at `2e15f51`, build-version
  `1.261116.0613`; the follow-up commit that added the changelog entry for these
  pages and this record was deployed after it). Verified on
  `https://jaikhyapaparampara.com`: `/colophon/` and `/changelog/` return 200 with
  `index, follow`, absolute canonicals, the full document shell and
  `/site.min.css`; every footer links both; `sitemap.xml` and `llms.txt` list
  both; the `validation` workflow is green.
