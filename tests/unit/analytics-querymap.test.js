"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { buildPageQueryMap, parseArgs } = require("../../scripts/analytics-querymap.js");

const row = (overrides) => ({
  source: "gsc",
  dataset: "querypage",
  date: "2026-12-01",
  query: "kali mantra",
  page: "https://jaikhyapaparampara.com/articles/a/",
  clicks: 1,
  impressions: 10,
  ctr: 0.1,
  position: 5,
  ...overrides,
});

test("aggregates clicks, impressions and impression-weighted position per page and query", () => {
  const rows = [
    row({ query: "kali mantra", clicks: 2, impressions: 100, position: 4 }),
    row({ query: "kali mantra", date: "2026-12-02", clicks: 3, impressions: 100, position: 6 }),
    row({ query: "bhairava", clicks: 0, impressions: 50, position: 12 }),
  ];
  const pages = buildPageQueryMap(rows, { start: "2026-12-01", end: "2026-12-02" });
  assert.equal(pages.length, 1);
  const page = pages[0];
  assert.equal(page.path, "/articles/a/");
  assert.equal(page.clicks, 5);
  assert.equal(page.impressions, 250);
  assert.equal(page.ctr, 0.02);
  assert.equal(page.position, 6.4); // (4*100 + 6*100 + 12*50) / 250
  assert.equal(page.queryCount, 2);
  assert.deepEqual(page.queries.map((q) => q.query), ["kali mantra", "bhairava"]);
  const mantra = page.queries[0];
  assert.equal(mantra.clicks, 5);
  assert.equal(mantra.impressions, 200);
  assert.equal(mantra.position, 5);
});

test("ignores other datasets, other sources and rows outside the window", () => {
  const rows = [
    row({}),
    row({ dataset: "query" }),
    row({ source: "cf", dataset: "pageloads" }),
    row({ date: "2026-11-01" }),
  ];
  const pages = buildPageQueryMap(rows, { start: "2026-12-01", end: "2026-12-02" });
  assert.equal(pages.length, 1);
  assert.equal(pages[0].path, "/articles/a/");
});

test("normalises page URLs to a path with a trailing slash", () => {
  const rows = [
    row({ page: "https://jaikhyapaparampara.com/articles/a/index.html" }),
    row({ page: "https://jaikhyapaparampara.com/articles/b" }),
    row({ page: "https://jaikhyapaparampara.com/tags/kali/" }),
  ];
  const pages = buildPageQueryMap(rows, { start: "2026-12-01", end: "2026-12-02" });
  assert.deepEqual(
    pages.map((page) => page.path).sort(),
    ["/articles/a/", "/articles/b/", "/tags/kali/"],
  );
});

test("never emits more than twelve queries per page", () => {
  const rows = Array.from({ length: 20 }, (_, index) =>
    row({ query: `query ${index}`, impressions: 100 - index }),
  );
  const pages = buildPageQueryMap(rows, { start: "2026-12-01", end: "2026-12-02" });
  assert.equal(pages[0].queryCount, 20);
  assert.equal(pages[0].queries.length, 12);
  assert.equal(pages[0].queries[0].query, "query 0");
  assert.equal(pages[0].queries[11].query, "query 11");
});

test("parseArgs defaults to a 28-day window and validates --days", () => {
  const options = parseArgs([]);
  assert.equal(options.days, 28);
  assert.equal(options.quiet, false);
  assert.throws(() => parseArgs(["--days", "0"]), /--days must be 1\.\.90/);
  assert.throws(() => parseArgs(["--days", "nope"]), /--days must be 1\.\.90/);
  assert.throws(() => parseArgs(["--unknown"]), /Unknown argument/);
});
