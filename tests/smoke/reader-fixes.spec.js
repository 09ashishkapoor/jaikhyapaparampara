const { test, expect } = require("@playwright/test");

const RADIO = "https://radio.jaikhyapaparampara.com";

test("a reader who scrolls after an in-page link is not pulled back", async ({ page }) => {
	await page.goto("/");
	await page.evaluate(() => document.querySelector('a[href="#recently-added"]').click());
	await page.waitForTimeout(500);
	await page.mouse.move(600, 400);
	await page.mouse.wheel(0, 700);
	await page.waitForTimeout(300);
	const position = await page.evaluate(() => window.scrollY);
	await page.waitForTimeout(1200);
	expect(Math.abs((await page.evaluate(() => window.scrollY)) - position)).toBeLessThan(3);
});

test("bylines, dates and tags in article metadata are intact", async ({ request }) => {
	const html = await (await request.get("/articles/batuka-bhairava-maa-durga-or-maa-kali-wiztymhtYb4/")).text();
	expect(html).toContain("Shri Praveen Radhakrishnan");
	expect(html).not.toContain("???");
	const article = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
	expect(article.author.name).toBe("Shri Praveen Radhakrishnan");
	expect(Date.parse(article.dateModified)).toBeGreaterThanOrEqual(Date.parse(article.datePublished));
	expect(html).toMatch(/⏱ \d+ min read/);
});

test("large tags are split into pages of 50", async ({ request }) => {
	const first = await (await request.get("/tags/guru-baba-shyama-khyapa/")).text();
	expect(first.match(/class="article-card"/g)).toHaveLength(50);
	expect(first).toContain('href="/tags/guru-baba-shyama-khyapa/page/2/"');
	const second = await request.get("/tags/guru-baba-shyama-khyapa/page/2/");
	expect(second.status()).toBe(200);
	const html = await second.text();
	expect(html).toContain('<link rel="canonical" href="https://jaikhyapaparampara.com/tags/guru-baba-shyama-khyapa/page/2/">');
	expect(html).toContain('<meta name="robots" content="noindex, follow">');
});

test("hub pages share a 1200x630 card that exists", async ({ request }) => {
	for (const url of ["/", "/about/", "/articles/", "/articles/3/", "/ebooks/", "/topics/", "/articles/topics/prophecy-world-events/"]) {
		const html = await (await request.get(url)).text();
		const image = html.match(/property="og:image"\s+content="https:\/\/jaikhyapaparampara\.com(\/images\/og\/page--[^"]+)"/);
		expect(image, url).not.toBeNull();
		expect((await request.get(image[1])).status(), url).toBe(200);
	}
});

test("the radio stays paused, reconnects on resume, and can stop connecting", async ({ page }) => {
	await page.route(`${RADIO}/**`, (route) =>
		route.request().url().includes("/api/")
			? route.fulfill({ json: { is_online: true, now_playing: { song: { id: "1", title: "Talk" } }, song_history: [] } })
			: route.abort(),
	);
	// A stand-in for the audio element: the stream itself is not available in tests.
	await page.addInitScript(() => {
		window.loads = 0;
		window.connects = true;
		let paused = true;
		const media = HTMLMediaElement.prototype;
		Object.defineProperty(media, "paused", { get: () => paused });
		Element.prototype.setAttribute = new Proxy(Element.prototype.setAttribute, {
			apply(target, element, args) {
				if (element.id === "radio-audio" && args[0] === "src") {
					window.loads += 1;
					return undefined;
				}
				return Reflect.apply(target, element, args);
			},
		});
		media.play = function () {
			paused = false;
			if (!window.connects) return new Promise((_, reject) => { this.stop = reject; });
			setTimeout(() => this.dispatchEvent(new Event("playing")));
			return Promise.resolve();
		};
		media.pause = function () {
			if (paused) return;
			paused = true;
			if (this.stop) this.stop(new DOMException("", "AbortError"));
			setTimeout(() => this.dispatchEvent(new Event("pause")));
		};
	});
	await page.clock.install();
	await page.goto("/radio/");
	const toggle = page.locator("#radio-toggle");
	const status = page.locator("#radio-status-text");

	await toggle.click();
	await page.clock.runFor(100);
	await expect(status).toHaveText("Live now");
	await toggle.click();
	await page.clock.runFor(100);
	await expect(status).toHaveText("Paused");
	await page.clock.runFor(31_000);
	await expect(status).toHaveText("Paused");
	expect(await page.evaluate(() => window.loads)).toBe(0);

	await toggle.click();
	await page.clock.runFor(100);
	await expect(status).toHaveText("Live now");
	expect(await page.evaluate(() => window.loads)).toBe(1);

	await toggle.click();
	await page.evaluate(() => { window.connects = false; });
	await page.clock.runFor(100);
	await toggle.click();
	await expect(toggle).toHaveAttribute("aria-label", /Stop connecting/);
	await expect(toggle).toBeEnabled();
	await toggle.click();
	await page.clock.runFor(100);
	await expect(status).toHaveText("Paused");
	await expect(toggle).toHaveAttribute("aria-label", "Play Guru Vani Radio");
});
