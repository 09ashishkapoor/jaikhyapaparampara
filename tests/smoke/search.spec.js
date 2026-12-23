const { test, expect } = require("@playwright/test");

const ENTRIES = [
	{ title: "Kali and Mahakali", url: "/articles/1/", tags: ["Kali"], description: "Ma \"Kali\" <b> & Shiva" },
	{ title: "Kālī Pūjā", url: "/articles/2/", tags: [], description: "Ma Tara" },
];

async function search(page, query) {
	await page.route("**/article-index.json", (route) => route.fulfill({ json: ENTRIES }));
	await page.route("**/search-index.json", (route) =>
		route.fulfill({ json: ENTRIES.map(({ url, description }) => ({ url, content: description })) }),
	);
	await page.goto(`/search/?q=${encodeURIComponent(query)}`);
	await expect(page.locator("#resultsPanel")).toHaveAttribute("aria-busy", "false");
	await expect(page.locator(".result-link").first()).toBeVisible();
}

test("several search words are highlighted without damaging the titles", async ({ page }) => {
	await search(page, "kali ma");
	await expect(page.locator(".result-title").filter({ hasText: "Kali and Mahakali" })).toHaveText("Kali and Mahakali");
	await expect(page.locator(".result-title mark").first()).toHaveText("Kali");
	await expect(page.locator(".result-link mark mark")).toHaveCount(0);
});

test("search ignores Latin diacritics in the query and in the text", async ({ page }) => {
	for (const query of ["kali", "kālī"]) {
		await search(page, query);
		await expect(page.locator(".result-link")).toHaveCount(2);
		await expect(page.locator(".result-title mark", { hasText: "Kālī" })).toHaveCount(1);
	}
});

test("quotes and markup in article text are shown as text", async ({ page }) => {
	await search(page, "\"kali\"");
	await expect(page.locator(".result-excerpt").first()).toHaveText("Ma \"Kali\" <b> & Shiva");
});

test("real results for a common query are intact", async ({ page }) => {
	await page.goto("/search/?q=kali%20ma");
	await expect(page.locator("#resultsPanel")).toHaveAttribute("aria-busy", "false", { timeout: 15_000 });
	const text = await page.locator("#resultsList").innerText();
	expect(text).toMatch(/kali/i);
	expect(text).not.toMatch(/<\/?mark|mark>|&quot;|&#\d+;/);
});
