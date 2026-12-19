import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { preview } from "astro";
import { chromium } from "playwright";
import { links, site } from "../src/data/site.ts";
import { facts, lastChecked } from "../src/data/facts.ts";

const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const primary = [links.hackBrasil, links.papiro, links.usher];

// Find the largest block for one heading, independent of wrapper tags and CSS classes.
function sectionFor(page, name) {
  return page.locator("body *").filter({
    has: page.getByRole("heading", { name }),
    hasNot: page.getByRole("heading").nth(1),
  }).first();
}

function checkClaim(text, claim) {
  // A count must match in full, even if a different count ends with the same digits.
  const pattern = new RegExp(`(?<!\\d)${RegExp.escape(claim)}(?!\\d)`);
  assert.match(text.replace(/\s+/g, " "), pattern, "Missing claim: " + claim);
}

async function checkPortfolio(page, width) {
  const profile = sectionFor(page, site.name);
  assert.equal(await page.getByRole("heading", { level: 1 }).innerText(), site.name);
  const text = await profile.innerText();
  assert.match(site.role, /Jotha Prime/);
  for (const claim of [site.role, site.place, facts.senior.value]) checkClaim(text, claim);
  if (width >= 1024) checkClaim(text, facts.jobStart.value);
  const date = new Date(lastChecked()).toLocaleDateString("pt-BR", { dateStyle: "long", timeZone: "UTC" });
  assert.equal(await page.locator("footer time").innerText(), date);

  assert.ok(await profile.locator("img").first().isVisible(), "Missing portrait");
  const loaded = await page.locator("img").evaluateAll((images) => images.every((i) => i.naturalWidth > 0));
  assert.ok(loaded, "An image failed to load");

  const link = (href) => page.getByRole("link").and(page.locator(`[href="${href}"]`)).first();
  for (const href of [site.linkedin, site.github, "mailto:" + site.email]) {
    assert.ok(await link(href).isVisible(), "Missing link: " + href);
  }
  for (const [name, destinations, claim] of [
    ["papiro", [links.papiro, links.hackBrasil], facts.papiroQuestions.value],
    ["Usher", [links.usher, links.eventoLivre], `${facts.usherCities.value} ${facts.usherCities.label}`],
    ["KnickKnackLabs", [links.contributions, links.undo], `${facts.kklRepos.value} ${facts.kklRepos.label}`],
    ["oikos", [links.oikos, links.agentPRs], facts.agentOpenPrs.value],
  ]) {
    const section = sectionFor(page, name);
    for (const url of destinations) {
      assert.ok(await section.locator(`a[href="${url}"]`).isVisible(), `Missing link: ${url} for ${name}`);
    }
    checkClaim(await section.innerText(), claim);
  }
  const award = await link(links.hackBrasil).innerText();
  checkClaim(award, `${facts.hackBrasil.label} ${facts.hackBrasil.value}`);
  assert.match(award, /Acesso à educação/i);
  checkClaim(await link(links.contributions).innerText(), facts.kklMergedPrs.value);
  const agent = await link(links.agentPRs).innerText();
  assert.match(agent, /abertos/i);

  if (width === 375) {
    const bytes = await page.evaluate(() =>
      performance.getEntries().reduce((sum, entry) => sum + (entry.transferSize || 0), 0));
    assert.ok(bytes > 0 && bytes < 150_000, `Mobile preview transferred ${bytes} bytes`);
    for (const target of [page.getByText(site.role), ...primary.map(link)]) {
      const visible = await target.evaluate((element) => {
        const { left, top, right, bottom } = element.getBoundingClientRect();
        const center = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
        return top >= 0 && left >= 0 && bottom <= innerHeight && right <= innerWidth && element.contains(center);
      });
      assert.ok(visible, `Obscured or outside the initial viewport: ${await target.innerText()}`);
    }
  }
}

function linkAppearance(links) {
  return links.map((link) => {
    const style = getComputedStyle(link);
    return {
      href: link.href,
      focused: link.matches(":focus-visible"),
      appearance: [style.outline, style.boxShadow, style.border, style.color, style.background, style.textDecoration],
    };
  });
}

async function checkAccessibility(page) {
  await page.addScriptTag({ path: axe });
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
    });
    return result.violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)]);
  });
  assert.deepEqual(violations, []);
  const anchors = page.locator("a[href]:visible");
  const initial = await anchors.evaluateAll(linkAppearance);
  const reached = new Set();
  for (let i = 0; i < initial.length; i++) {
    await page.keyboard.press("Tab");
    const current = await anchors.evaluateAll(linkAppearance);
    const index = current.findIndex((link) => link.focused);
    assert.notEqual(index, -1, "Expected a keyboard-focused link");
    assert.notDeepEqual(current[index].appearance, initial[index].appearance,
      "No visible focus change on " + current[index].href);
    reached.add(index);
  }
  assert.equal(reached.size, initial.length, "Tab should reach every visible link");
}

async function checkLayout(page, width) {
  for (const size of ["100%", "150%", "200%"]) {
    await page.evaluate((fontSize) => { document.documentElement.style.fontSize = fontSize; }, size);
    const { scrollWidth, overlap } = await sectionFor(page, site.name).evaluate((profile) => {
      const photo = profile.querySelector("img").getBoundingClientRect();
      const overlap = [...profile.querySelectorAll("h1, p")].some((element) => {
        const text = element.getBoundingClientRect();
        return photo.bottom > text.top && photo.top < text.bottom && photo.left < text.right && photo.right > text.left;
      });
      return { scrollWidth: document.documentElement.scrollWidth, overlap };
    });
    const label = `${width}px, ${size} font size`;
    assert.equal(scrollWidth, width, "Overflow at " + label);
    assert.equal(overlap, false, "Portrait overlaps introduction at " + label);
  }
}

async function checkMissing(page, origin, javaScriptEnabled) {
  for (const path of ["/missing-page", "/jotha-prime-pitch", "/jotha-prime-pitch/", "/jotha-prime-pitch-poster.webp"]) {
    const response = await page.goto(origin + path);
    assert.equal(response.status(), 404, path);
    assert.equal(response.request().redirectedFrom(), null, "Unexpected redirect from " + path);
    const robots = await page.locator('meta[name="robots"]').getAttribute("content");
    assert.match(robots, /\bnoindex\b/i);
    assert.match(robots, /\bnofollow\b/i);
  }
  if (javaScriptEnabled) await checkAccessibility(page);
  await page.locator('a[href="/"]').click();
  assert.equal(page.url(), origin + "/");
  assert.equal(await page.getByRole("heading", { level: 1 }).innerText(), site.name);
}

async function checkPage(browser, origin, width, theme, javaScriptEnabled = true) {
  const page = await browser.newPage({
    viewport: { width, height: 667 },
    locale: "pt-BR",
    colorScheme: theme,
    isMobile: width < 640,
    hasTouch: width < 640,
    deviceScaleFactor: width < 640 ? 2 : 1,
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
    if (response.status() === 404 && response.request().isNavigationRequest()) return;
    if (!response.ok()) errors.push(response.status() + " " + response.url());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  const response = await page.goto(origin);
  assert.equal(response.status(), 200);
  await page.evaluate(() => document.fonts.ready);
  assert.deepEqual(errors, []);
  await checkPortfolio(page, width);
  if (javaScriptEnabled) await checkAccessibility(page);
  await checkLayout(page, width);
  if (width === 375) await checkMissing(page, origin, javaScriptEnabled);
  assert.deepEqual(errors, []);
  await page.close();
  const routes = width === 375 ? "home and 404 routes" : "home";
  console.log(`Passed: ${routes} at ${width}px ${theme}${javaScriptEnabled ? "" : " without JavaScript"}`);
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
  } finally {
    await browser.close();
  }
} finally {
  await server.stop();
}
