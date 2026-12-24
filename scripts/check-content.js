#!/usr/bin/env node
"use strict";

// Fast checks for damaged article content and broken generated HTML.
//
//   npm run check:content             article sources only
//   npm run check:content -- _site    also every built HTML page
//
// It reads files and never changes them.
const fs = require("fs");
const path = require("path");

const ARTICLE_DIR = path.join(__dirname, "..", "articles");

// Articles that already had unbalanced tags when this check was added. Repairing
// them means editing transcript bodies, which needs the owner's approval
// (AGENTS.md rule 7). Remove a name once its article is fixed; add none.
const KNOWN_MARKUP_ISSUES = new Set([
	"does-the-mother-of-the-earth-get-sick-guru-shyama-khyapa-explains.md",
	"self-knowledge-atmagyan-who-am-i-guru-shyama-khyapa-on-the-path-to-truth.md",
	"solar-storms-and-the-end-of-an-era-guru-shyama-khyapas-2021-predictions.md",
	"the-earths-rotation-and-the-coming-pralaya-guru-shyama-khyapas-prophecy.md",
	"the-life-and-vedic-vision-of-balak-brahmachari-guru-shyama-khyapas-insights.md",
	"the-messenger-of-death-guru-shyama-khyapa-on-the-moons-shifting-orbit.md",
]);

const TAG = /<\/?[a-z][^\s/>]*(?:\s+[^\s"'<>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*\s*\/?>/iy;

/** Tags whose attributes do not parse, such as a quote inside a quoted value. */
function malformedTags(html) {
	const text = html.replace(
		/<!--[\s\S]*?-->|(<(script|style|pre|textarea)\b[^>]*>)[\s\S]*?(<\/\2>)/gi,
		(match, open, name, close) => (open ? open + close : ""),
	);
	const found = [];
	for (const start of text.matchAll(/<\/?[a-z]/gi)) {
		TAG.lastIndex = start.index;
		if (!TAG.test(text)) found.push(text.slice(start.index, start.index + 80));
	}
	return found;
}

/** Problems with the <div>/<span> structure of an article body. */
function markupProblems(body) {
	const problems = [];
	if (body.lastIndexOf("<") > body.lastIndexOf(">")) problems.push("ends inside an HTML tag");
	const open = [];
	for (const [, closing, name] of body.matchAll(/<(\/?)(div|span)\b[^>]*>/g)) {
		if (!closing) open.push(name);
		else if (open.at(-1) === name) open.pop();
		else problems.push(`unexpected </${name}>`);
	}
	if (open.length) problems.push(`unclosed ${open.map((name) => `<${name}>`).join(", ")}`);
	return problems;
}

function checkArticle(source) {
	const match = /^\ufeff?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/.exec(source);
	if (!match) return { encoding: ["missing frontmatter"], markup: [] };
	const encoding = [];
	if (/^(?:author|title|breadcrumbTitle):.*\?\?\?/m.test(match[1])) {
		encoding.push('"???" in the byline or title (a lost emoji or letter)');
	}
	if (/>\s*\?\?|\?{5}/.test(source)) encoding.push('"??" where an emoji or non-Latin text was lost');
	if (/>[^<]*\b(?:Here is (?:a|the) [^<]*\b(?:transcript|translation)\b|This is a (?:clean, [^<]*)?transcript\b|This transcript (?:is|provides|captures)\b)/.test(match[2])) {
		encoding.push("a translation tool's note is left in the transcript");
	}
	if (source.includes("\ufffd")) encoding.push("contains the U+FFFD replacement character");
	return { encoding, markup: markupProblems(match[2]) };
}

function htmlFiles(dir) {
	return fs
		.readdirSync(dir, { recursive: true })
		.filter((file) => file.endsWith(".html"))
		.map((file) => path.join(dir, file));
}

function main([siteDir]) {
	const failures = [];
	const names = fs.readdirSync(ARTICLE_DIR).filter((name) => name.endsWith(".md"));
	for (const name of names) {
		const { encoding, markup } = checkArticle(fs.readFileSync(path.join(ARTICLE_DIR, name), "utf8"));
		const known = KNOWN_MARKUP_ISSUES.has(name);
		const problems = known ? encoding : [...encoding, ...markup];
		if (known && !markup.length) problems.push("is fixed: remove it from KNOWN_MARKUP_ISSUES");
		for (const problem of problems) failures.push(`articles/${name}: ${problem}`);
	}
	console.log(`Checked ${names.length} articles (${KNOWN_MARKUP_ISSUES.size} with known markup issues).`);

	if (siteDir) {
		const files = htmlFiles(siteDir);
		for (const file of files) {
			if (KNOWN_MARKUP_ISSUES.has(`${path.basename(path.dirname(file))}.md`)) continue;
			for (const tag of malformedTags(fs.readFileSync(file, "utf8")).slice(0, 3)) {
				failures.push(`${file}: malformed tag ${tag}`);
			}
		}
		console.log(`Checked ${files.length} HTML pages.`);
	}

	if (failures.length) {
		console.error(failures.join("\n"));
		process.exitCode = 1;
	} else {
		console.log("No new problems.");
	}
}

if (require.main === module) main(process.argv.slice(2));

module.exports = { checkArticle, malformedTags, markupProblems };
