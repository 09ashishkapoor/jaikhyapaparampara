const assert = require("node:assert/strict");
const test = require("node:test");
const { cleanText } = require("../../lib/articleIndex.js");
const { levelLeadingHeadings } = require("../../lib/headingLevels.js");
const { pages, pageCard } = require("../../lib/pageCards.js");

test("search text decodes entities once, after removing tags", () => {
	assert.equal(cleanText("<p>&quot;Jai Ma&quot; &#39;Tara&#x27;&nbsp;&amp; Kali</p>"), "\"Jai Ma\" 'Tara' & Kali");
	assert.equal(cleanText("a &lt;b&gt; c"), "a <b> c");
	assert.equal(cleanText("&amp;lt;"), "&lt;");
	assert.equal(cleanText("&unknown; &#0;"), "&unknown; &#0;");
	assert.equal(cleanText("<style>x{}</style><p>one</p><p>two</p>"), "one two");
	assert.equal(cleanText(null), "");
});

test("headings before the first h2 are announced without a skipped level", () => {
	assert.equal(
		levelLeadingHeadings('<h3 class="a">A</h3><h4>B</h4><h2>C</h2><h3>D</h3>'),
		'<h3 aria-level="2" class="a">A</h3><h4 aria-level="3">B</h4><h2>C</h2><h3>D</h3>',
	);
	assert.equal(levelLeadingHeadings("<p>x</p><h2>A</h2><h3>B</h3>"), "<p>x</p><h2>A</h2><h3>B</h3>");
});

test("archive pages share a card, and other pages keep their own", () => {
	assert.equal(pageCard("/articles/7/"), pageCard("/articles/"));
	assert.equal(pageCard("/articles/a-z/7/"), pageCard("/articles/a-z/"));
	assert.equal(pageCard("/radio/"), null);
	assert.equal(new Set(pages.map((page) => page.slug)).size, pages.length);
});
