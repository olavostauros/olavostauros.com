import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { parse } from "ultrahtml";
import { querySelector, querySelectorAll } from "ultrahtml/selector";
import { facts } from "../src/data/facts.ts";
import { links, site } from "../src/data/site.ts";

const markup = readFileSync("dist/index.html", "utf8");
const home = parse(markup);
const missing = parse(readFileSync("dist/404.html", "utf8"));

test("the build serves only the portfolio and the standard error page", () => {
  const output = readdirSync("dist", { recursive: true });
  assert.deepEqual(output.filter((name) => name.endsWith(".html")).sort(), ["404.html", "index.html"]);
  assert.ok(!output.some((name) => name.includes("jotha-prime-pitch")));

  for (const [file, page] of [["index.html", home], ["404.html", missing]]) {
    assert.equal(querySelector(page, "html").attributes.lang, "pt-BR", file);
    for (const { name, attributes } of querySelectorAll(page, "*")) {
      assert.doesNotMatch(name, /^(script|iframe|astro-island)$/i, `Script or embed in ${file}`);
      for (const [key, value] of Object.entries(attributes)) {
        assert.doesNotMatch(key, /^on[a-z]+$/i, `Inline script in ${file}`);
        if (/^http-equiv$/i.test(key)) assert.doesNotMatch(value, /^refresh$/i, `Redirect in ${file}`);
        if (/^(href|src)$/i.test(key)) {
          assert.doesNotMatch(value, /jotha-prime-pitch|youtube|wa\.me|^\s*javascript:/i, file);
        }
      }
    }
  }
});

test("only the portfolio is indexable and has the apex canonical URL", () => {
  const robots = (page) => querySelectorAll(page, 'meta[name="robots"]')
    .map((tag) => tag.attributes.content).join(" ").toLowerCase().split(/[,\s]+/);
  assert.ok(!robots(home).some((rule) => rule === "noindex" || rule === "none"));
  assert.ok(robots(missing).includes("noindex") && robots(missing).includes("nofollow"));
  assert.equal(querySelector(home, 'link[rel="canonical"]').attributes.href, "https://olavostauros.com/");
  assert.equal(readFileSync("dist/CNAME", "utf8").trim(), "olavostauros.com");
});

test("the social preview references the published 1200 × 630 PNG", () => {
  const preview = querySelector(home, 'meta[property="og:image"]');
  assert.equal(preview.attributes.content, "https://olavostauros.com/portfolio.png");
  const image = readFileSync("dist/portfolio.png");
  assert.equal(image.toString("ascii", 1, 4), "PNG");
  assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [1200, 630]);
});

test("the email protection markers enclose the working mail link", () => {
  const protectedLink = markup.match(/<!--email_off-->(.*?)<!--\/email_off-->/s)?.[1];
  assert.ok(protectedLink, "Missing email protection markers");
  assert.equal(querySelector(parse(protectedLink), 'a[href^="mailto:"]')?.attributes.href, "mailto:" + site.email);
});

test("the footer dates the oldest published fact", () => {
  const oldest = Object.values(facts).map((fact) => fact.checked).sort()[0];
  assert.equal(querySelector(home, "footer time")?.attributes.datetime, oldest);
});

test("public PR searches distinguish Olavo's merged changes from the agent's open requests", () => {
  for (const [href, author, state] of [
    [links.contributions, "olavostauros", "merged"],
    [links.agentPRs, "knack-oikos", "open"],
  ]) {
    const url = new URL(href);
    assert.equal(url.origin + url.pathname, "https://github.com/search");
    assert.equal(url.searchParams.get("type"), "pullrequests");
    const terms = url.searchParams.get("q").split(/\s+/);
    for (const term of ["org:KnickKnackLabs", "author:" + author, "is:pr", "is:" + state]) {
      assert.ok(terms.includes(term), `Missing ${term} in ${href}`);
    }
  }
});
