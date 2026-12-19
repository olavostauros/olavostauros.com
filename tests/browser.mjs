import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { preview } from "astro";
import { chromium } from "playwright";
import { links, site } from "../src/data/site.ts";
import { facts } from "../src/data/facts.ts";

const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

async function checkPage(browser, origin, width, theme, javaScriptEnabled = true) {
  const page = await browser.newPage({
    viewport: { width, height: 667 },
    locale: "pt-BR",
    colorScheme: theme,
    isMobile: width < 640,
    hasTouch: width < 640,
    javaScriptEnabled,
  });
  const errors = [];
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    errors.push("External resource: " + url.origin);
    return route.abort();
  });
  page.on("response", (response) => {
    if (!response.ok()) errors.push(response.status() + " " + response.url());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(origin);
  await page.evaluate(() => document.fonts.ready);
  assert.deepEqual(errors, []);
  assert.equal(await page.locator("h1").innerText(), site.name);
  assert.equal(await page.locator('a[href^="mailto:"]').getAttribute("href"), "mailto:" + site.email);
  assert.equal(await page.locator("img").evaluateAll((images) => images.every((i) => i.naturalWidth > 0)), true);

  const expected = [
    [links.hackBrasil, "Finalista do Hack Brasil"],
    [links.papiro, "Abrir o papiro"],
    [links.usher, "Explorar eventos"],
    [links.contributions, facts.kklMergedPrs.value + " PRs meus"],
    [links.agentPRs, facts.agentOpenPrs.value + " PRs abertos"],
  ];
  for (const [href, name] of expected) {
    const link = page.locator(`a[href="${href}"]`);
    assert.ok((await link.innerText()).includes(name), name);
    if (width === 375 && [links.hackBrasil, links.papiro, links.usher].includes(href)) {
      const box = await link.boundingBox();
      assert.ok(box.y >= 0 && box.y + box.height <= 667, name + " is below the fold");
    }
  }
  if (javaScriptEnabled) {
    await page.addScriptTag({ path: axe });
    const violations = await page.evaluate(async () => {
      const result = await window.axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
      });
      return result.violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)]);
    });
    assert.deepEqual(violations, []);
    for (const link of await page.locator("a").all()) {
      await page.keyboard.press("Tab");
      assert.ok(await link.evaluate((a) => a.matches(":focus-visible") && getComputedStyle(a).outlineStyle !== "none"));
    }
  }
  for (const size of ["100%", "150%", "200%"]) {
    await page.evaluate((fontSize) => { document.documentElement.style.fontSize = fontSize; }, size);
    const { scrollWidth, overlap } = await page.evaluate(() => {
      const photo = document.querySelector(".profile-photo").getBoundingClientRect();
      const intro = document.querySelector(".intro").getBoundingClientRect();
      return {
        scrollWidth: document.documentElement.scrollWidth,
        overlap: photo.bottom > intro.top && photo.left < intro.right,
      };
    });
    const label = `${width}px, ${size} font size`;
    assert.equal(scrollWidth, width, "Overflow at " + label);
    assert.equal(overlap, false, "Portrait overlaps introduction at " + label);
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`Passed: ${width}px ${theme}${javaScriptEnabled ? "" : " without JavaScript"}`);
}

const server = await preview({ server: { host: "localhost", port: 0 }, logLevel: "silent" });
const origin = new URL(server.urls.local[0]).origin;
try {
  const browser = await chromium.launch({ channel: "chrome", executablePath: process.env.CHROMIUM_PATH });
  try {
    await checkPage(browser, origin, 375, "light");
    await checkPage(browser, origin, 375, "dark");
    await checkPage(browser, origin, 375, "light", false);
    for (const width of [320, 640, 768, 1440]) await checkPage(browser, origin, width, "light");

    const page = await browser.newPage();
    for (const path of ["/jotha-prime-pitch", "/jotha-prime-pitch/", "/jotha-prime-pitch-poster.webp"]) {
      const response = await page.goto(origin + path);
      assert.equal(response.status(), 404, path);
      assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex, nofollow");
    }
    await page.getByRole("link", { name: "Ir para o portfólio" }).click();
    assert.equal(page.url(), origin + "/");
    console.log("Passed: retired page, poster and return link");
  } finally {
    await browser.close();
  }
} finally {
  await server.stop();
}
