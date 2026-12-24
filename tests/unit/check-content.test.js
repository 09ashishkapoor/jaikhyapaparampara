const assert = require("node:assert/strict");
const test = require("node:test");
const { checkArticle, malformedTags, markupProblems } = require("../../scripts/check-content.js");

test("finds cut-off and unbalanced article markup", () => {
	assert.deepEqual(markupProblems('<div class="a"><span>text</span></div>\n'), []);
	assert.deepEqual(markupProblems('<div><span class="'), ["ends inside an HTML tag", "unclosed <div>"]);
	assert.deepEqual(markupProblems("<div>text</div></div>"), ["unexpected </div>"]);
});

test("finds a byline that lost its emoji", () => {
	const article = (author) => `---\r\ntitle: "Why???"\r\nauthor: "${author}"\r\n---\r\nReally???`;
	assert.equal(checkArticle(article("??? Guru").replace("Why???", "Why")).encoding.length, 1);
	assert.equal(checkArticle(article("🗣️ Guru").replace("Why???", "Why?")).encoding.length, 0);
});

test("finds attributes broken by an unescaped quote, and only those", () => {
	assert.equal(malformedTags('<li data-x="say "Ma" now">').length, 1);
	assert.deepEqual(malformedTags('<a href="/x?a=1&amp;b=2" hidden title="a > b">x</a><br/><img src=x alt=\'"\'>'), []);
	assert.deepEqual(malformedTags('<script>if (a <b && "x") {}</script><!-- <a "> --> 1 < 2'), []);
});
