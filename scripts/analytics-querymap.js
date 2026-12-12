#!/usr/bin/env node
"use strict";

// One-off export: page -> query map from the R2 raw store.
//
//   npm run analytics:querymap -- --reports-dir ../reports-checkout --quiet
//   npm run analytics:querymap -- --store-dir .analytics/store --out .analytics/querymap
//
// The result answers "which queries does Google show this page for?" and is used
// to audit whether article titles match the queries they actually receive. It is
// a private artefact: the script never prints traffic numbers, and the output
// belongs in the private reports repository, never in this one.
//
// Environment: the same R2 variables as scripts/analytics-pull.js.

const fs = require("fs");
const path = require("path");

const { addDays, toIsoDate, windowEndingAt } = require("../lib/analytics/dates.js");
const { parseJsonl } = require("../lib/analytics/jsonl.js");
const { createR2Store, createFileStore } = require("../lib/analytics/store.js");
const { resolveConfig, isR2Configured } = require("./analytics-pull.js");

const RAW_PREFIX = "analytics/raw";
const DEFAULT_DAYS = 28;
const MAX_QUERIES_PER_PAGE = 12;
const DEFAULT_SITE = "https://jaikhyapaparampara.com";

const USAGE = `Usage: node scripts/analytics-querymap.js [options]

  --now YYYY-MM-DD   window end + output date (default: today minus 2, GSC lag)
  --days N           window length in days (default: ${DEFAULT_DAYS})
  --store-dir PATH   read raw JSONL from a local directory
  --reports-dir PATH private reports checkout; writes PATH/reports/
  --out PATH         local output directory (default .analytics/querymap)
  --quiet            suppress progress lines (required in CI logs)
  --help             show this text`;

function parseArgs(argv) {
  const options = {
    now: "",
    days: DEFAULT_DAYS,
    storeDir: "",
    reportsDir: "",
    out: "",
    quiet: false,
    help: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const takeValue = (name) => {
      const value = argv[index + 1];
      if (value == null || value.startsWith("--")) throw new Error(`${name} needs a value`);
      index += 1;
      return value;
    };
    switch (arg) {
      case "--now":
        options.now = takeValue(arg);
        break;
      case "--days": {
        const value = Number(takeValue(arg));
        if (!Number.isInteger(value) || value < 1 || value > 90) throw new Error("--days must be 1..90");
        options.days = value;
        break;
      }
      case "--store-dir":
        options.storeDir = takeValue(arg);
        break;
      case "--reports-dir":
        options.reportsDir = takeValue(arg);
        break;
      case "--out":
        options.out = takeValue(arg);
        break;
      case "--quiet":
        options.quiet = true;
        break;
      case "--help":
      case "-h":
        options.help = true;
        break;
      default:
        throw new Error(`Unknown argument: ${arg}`);
    }
  }
  if (options.now && !/^\d{4}-\d{2}-\d{2}$/.test(options.now)) {
    throw new Error("--now must be an ISO date (YYYY-MM-DD)");
  }
  return options;
}

function pagePath(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return url.pathname.replace(/\/index\.html$/, "/").replace(/\/?$/, "/");
  } catch {
    return "";
  }
}

function weightedPosition(entry) {
  return entry.impressions > 0 ? entry.positionSum / entry.impressions : 0;
}

function finalize(entry) {
  return {
    clicks: entry.clicks,
    impressions: entry.impressions,
    ctr: entry.impressions > 0 ? Math.round((entry.clicks / entry.impressions) * 10000) / 10000 : 0,
    position: Math.round(weightedPosition(entry) * 10) / 10,
  };
}

// Pure aggregation, exported for the unit test.
function buildPageQueryMap(rows, { start, end } = {}) {
  const pages = new Map();
  for (const row of rows) {
    if (row.source !== "gsc" || row.dataset !== "querypage") continue;
    if (start && row.date < start) continue;
    if (end && row.date > end) continue;
    const page = pagePath(row.page || "");
    const query = String(row.query || "").trim();
    if (!page || !query) continue;
    const impressions = Number(row.impressions || 0);
    const clicks = Number(row.clicks || 0);
    const position = Number(row.position || 0);

    if (!pages.has(page)) pages.set(page, { clicks: 0, impressions: 0, positionSum: 0, queries: new Map() });
    const pageEntry = pages.get(page);
    pageEntry.clicks += clicks;
    pageEntry.impressions += impressions;
    pageEntry.positionSum += position * impressions;

    if (!pageEntry.queries.has(query)) pageEntry.queries.set(query, { clicks: 0, impressions: 0, positionSum: 0 });
    const queryEntry = pageEntry.queries.get(query);
    queryEntry.clicks += clicks;
    queryEntry.impressions += impressions;
    queryEntry.positionSum += position * impressions;
  }

  return [...pages.entries()]
    .map(([page, entry]) => {
      const queries = [...entry.queries.entries()]
        .map(([query, value]) => ({ query, ...finalize(value) }))
        .sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks || a.query.localeCompare(b.query))
        .slice(0, MAX_QUERIES_PER_PAGE);
      return {
        path: page,
        ...finalize(entry),
        queryCount: entry.queries.size,
        queries,
      };
    })
    .sort((a, b) => b.impressions - a.impressions || a.path.localeCompare(b.path));
}

function createStore({ options, config, cwd }) {
  if (options.storeDir) return createFileStore(path.resolve(cwd, options.storeDir));
  if (isR2Configured(config.r2)) return createR2Store(config.r2);
  throw new Error(
    "R2 is not configured (R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_ACCOUNT_ID) " +
      "and --store-dir was not given",
  );
}

async function readRows({ store, dates }) {
  const rows = [];
  for (const date of dates) {
    const text = await store.get(`${RAW_PREFIX}/${date}.jsonl`);
    if (text == null) continue;
    rows.push(...parseJsonl(text));
  }
  return rows;
}

async function run(
  argv = process.argv.slice(2),
  { env = process.env, cwd = process.cwd(), log = console.log } = {},
) {
  const options = parseArgs(argv);
  if (options.help) {
    log(USAGE);
    return { help: true };
  }
  const note = options.quiet ? () => {} : log;
  const config = resolveConfig(env);
  const siteUrl = config.site || DEFAULT_SITE;
  // Search Console settles ~2 days behind; default the window to the settled days.
  const windowEnd = options.now || addDays(toIsoDate(new Date()), -2);
  const { start: windowStart, dates } = windowEndingAt(windowEnd, options.days);

  const store = createStore({ options, config, cwd });
  const rows = await readRows({ store, dates });
  const pages = buildPageQueryMap(rows, { start: windowStart, end: windowEnd });

  const outDir = options.reportsDir
    ? path.join(path.resolve(cwd, options.reportsDir), "reports")
    : path.resolve(cwd, options.out || path.join(".analytics", "querymap"));
  fs.mkdirSync(outDir, { recursive: true });
  const fileName = `querymap-${windowEnd}.json`;
  const file = path.join(outDir, fileName);
  const payload = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    site: siteUrl,
    window: { start: windowStart, end: windowEnd, days: options.days },
    pages,
  };
  fs.writeFileSync(file, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  note(`querymap: ${pages.length} page(s) → ${path.relative(cwd, file) || file}`);
  return { file, pages: pages.length, window: payload.window };
}

async function main() {
  const result = await run();
  if (result && result.file) console.log(`analytics:querymap: wrote ${result.file}`);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error.stack || error.message);
    process.exit(1);
  });
}

module.exports = { buildPageQueryMap, parseArgs, run };
