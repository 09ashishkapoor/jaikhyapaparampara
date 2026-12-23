// About 290 articles start with an <h3>, directly under the page's <h1>. Screen
// readers then announce a skipped level. This sets the announced level of every
// heading before the first <h2>, so the article sources and the design stay as
// they are.
function levelLeadingHeadings(html) {
	const text = String(html || "");
	const firstH2 = text.search(/<h2\b/i);
	const end = firstH2 === -1 ? text.length : firstH2;
	const lead = text.slice(0, end);
	const levels = [...lead.matchAll(/<h([3-6])\b/gi)].map((match) => Number(match[1]));
	if (!levels.length) return text;
	const shift = Math.min(...levels) - 2;
	return (
		lead.replace(/<h([3-6])\b(?![^>]*\saria-level=)/gi, (tag, level) => `${tag} aria-level="${level - shift}"`) +
		text.slice(end)
	);
}

module.exports = { levelLeadingHeadings };
