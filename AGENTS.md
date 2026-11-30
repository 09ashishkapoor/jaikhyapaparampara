# Repository instructions

Read `ROADMAP.md` before non-trivial work. It is the source of truth for planned
changes and the constraints below.

1. **After adding or editing an article, run `npm run og` and commit the changed
   files in `images/og/`.** Articles ship incomplete without a 1200×630 social
   card. `npm run og -- --check` lists missing or stale cards. If you change the
   card design in `scripts/generate-og.js`, bump `CARD_VERSION` first so every
   card is regenerated.

2. **Never resize, re-encode over, or delete a file in `images/gallery/`.** The
   gallery masters are the archive, they are linked from the lightbox "View
   original" control, and they are published in the gallery `image[]` JSON-LD.
   Derivatives go in a separate output directory; never write a same-name `.webp`
   sibling next to a `.jpg` source (11 such pairs already exist).

3. **Never add a root-level `.md` file without checking `.eleventyignore`.** A
   root Markdown file that is not ignored is published as a bare HTML fragment.
   `/*.md` and `archive/` are currently ignored; verify before adding an
   exception.

4. **Editing `styles.css`, `site.css`, or `article.css` requires
   `python minify-css.py`; editing `script.js` requires `python minify-js.py`.**
   Neither minify step runs inside `npm run build`, so an unminified edit never
   reaches the site. `site.css` holds the tokens, reset, `.container`,
   `.back-link` and site chrome that every page loads as `/site.min.css`;
   `article.css` holds the article-only rules and is loaded only by article
   pages as `/article.min.css`. `styles.css` is the homepage's own stylesheet.
   Link them with absolute paths — a relative path only resolves from `/`.

5. **Build and verify by reading `_site/`.** Run `npm run build:test` (~105 s,
   ~3,700 files), then inspect the generated file. Do not trust the build log.
   Serve `_site` if you need to check a page in a browser.

6. **Article frontmatter must satisfy the taxonomy guard.** Required:
   `layout: article`, `title`, `description`, `date`, and a `category` that
   resolves through `categoryAliases` in `_data/topics.js` — an unknown category
   fails the build. Prefer the canonical hub name (for example "Prophecy and
   World Events").

7. **Sacred text is immutable.** Do not edit transcript bodies, mantras,
   quotations, speaker labels, or translations in `articles/` unless explicitly
   asked. Transcript-context work follows
   `.agents/skills/transcript-context/SKILL.md`, including its one-article-per-run
   rule and its `guard.py` check.

8. **Anything non-trivial goes through `ROADMAP.md`.** Do not relitigate its
   settled decisions, and do not copy image-optimisation recipes that resize
   sources in place.

9. **Traffic data is private; there is no third-party analytics tag.** The
   working surface is the weekly report in the private repository
   `09ashishkapoor/jaikhyapaparampara-analytics`. Never commit report data,
   traffic JSON, or an `.analytics/` file here, and never put traffic data on a
   public path. `/stats/` is an empty, `noindex`, unlinked page: do not link it
   and do not give it data. Measurement is Cloudflare Web Analytics
   (edge-injected, cookieless) plus the Search Console API — do not re-add
   Google Analytics or any other client-side tracker. Run
   `npm run test:analytics` after touching `lib/analytics/` or
   `scripts/analytics-*.js`.

10. **Fonts are self-hosted; never re-add a Google Fonts reference.** `fonts/`
    holds the Crimson Text + Philosopher woff2 subsets and the generated
    `fonts/fonts.css`. Regenerate with `npm run fonts:fetch` instead of editing
    either by hand, and keep the preload hints in `_includes/font-head.liquid`
    pointing at files that exist (`npm run fonts:check` verifies both). The CSP in
    `_headers` no longer allows `fonts.googleapis.com` or `fonts.gstatic.com`.

11. **After adding or changing an image, run `npm run images` and commit what it
    changes.** The build reads `_data/cache/images-cache.json` to put intrinsic
    `width`/`height` on every local `<img>`; an image that is not in that manifest
    ships without dimensions. The same command encodes the gallery lightbox
    derivatives declared as `viewer` in `_data/galleryImages.js`, always at
    `min(2048, native width)` — never an upscale — and refuses to write outside
    `images/gallery/responsive/`. `npm run images:check` lists missing or stale
    entries. Do not add dimensions by hand to `articles/`; the build transform in
    `lib/imageAttributes.js` owns them.

12. **Use repository subagents for substantial work that splits into independent
    batches.** Delegate self-contained work — inventories, first-pass checks,
    independent cross-checks, isolated implementation — through the harness's
    subagent tools; subagents inherit the session model unless a route is chosen
    explicitly. When a delegated route is available, `hy4-flash` (Hy4 Flash,
    `openrouter/tencent/hy4-flash`) suits inventory and first-pass checks, and
    `deepseek-flash-1017` (DeepSeek V4.1 Flash 1017, `deepseek/deepseek-flash`)
    suits other batches or independent cross-checks. The coordinator assigns
    non-overlapping write scopes, verifies findings against the source, and owns
    the final report. Keep audits read-only unless edits are authorized, and keep
    credentials and private analytics out of subagent prompts.
