// Social cards for pages that are not articles. scripts/generate-og.js renders
// one card per entry and _data/eleventyComputed.js uses it as the page's
// og:image. Pages with their own `ogImage` (radio, gallery, changelog, colophon)
// do not need an entry.
const { topics } = require("../_data/topics.js");

// Keeps page cards apart from article cards, which are named by article slug.
const PREFIX = "page--";

const pages = [
	{ url: "/", slug: "home", title: "Free Kali & Bhairava Sacred Texts and Teachings", label: "Temple of Knowledge" },
	{ url: "/about/", slug: "about", title: "About the Khyapa Parampara", label: "The Lineage" },
	{ url: "/articles/", slug: "articles", title: "Latest Articles, Topics & Archive", label: "Articles" },
	{ url: "/articles/a-z/", slug: "articles-a-z", title: "Articles A-Z Archive", label: "Articles" },
	{ url: "/ebooks/", slug: "ebooks", title: "Free Ebooks and Sacred Texts", label: "Ebooks" },
	{ url: "/glossary/", slug: "glossary", title: "Core Entities Glossary", label: "Glossary" },
	{ url: "/topics/", slug: "topics", title: "Eight Paths Through the Parampara", label: "Topics" },
	...topics.map((topic) => ({
		url: `/articles/topics/${topic.slug}/`,
		slug: `topic-${topic.slug}`,
		title: topic.name,
		label: "Topic",
	})),
].map((page) => ({ ...page, slug: `${PREFIX}${page.slug}` }));

const byUrl = new Map(pages.map((page) => [page.url, page]));

// Later pages of a paginated archive share the card of its first page.
function pageCard(url) {
	const path = String(url || "").replace(/^(\/articles\/(?:a-z\/)?)\d+\/$/, "$1");
	return byUrl.get(path) || null;
}

module.exports = { pages, pageCard };
