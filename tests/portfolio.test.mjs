import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { facts, lastChecked } from "../src/data/facts.ts";
import { site } from "../src/data/site.ts";

const home = readFileSync("dist/index.html", "utf8");

test("the build contains the portfolio and a non-indexed 404 only", () => {
  const output = readdirSync("dist", { recursive: true });
  assert.deepEqual(output.filter((name) => name.endsWith(".html")).sort(), ["404.html", "index.html"]);
  assert.ok(!output.some((name) => name.includes("jotha-prime-pitch")));
  assert.doesNotMatch(home, /jotha-prime-pitch|youtube|wa\.me|<script|<iframe|<astro-island|noindex/i);
  assert.match(readFileSync("dist/404.html", "utf8"), /noindex, nofollow/);
});

test("the portfolio has a standalone preview and a real mail link without scripts", () => {
  assert.ok(home.includes('lang="pt-BR"'));
  assert.ok(home.includes('<link rel="canonical" href="https://olavostauros.com/"'));
  assert.ok(home.includes('property="og:image" content="https://olavostauros.com/portfolio.png"'));
  assert.ok(existsSync("dist/portfolio.png"));
  const image = readFileSync("dist/portfolio.png");
  assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [1200, 630]);
  const protectedLink = home.match(/<!--email_off-->(.*?)<!--\/email_off-->/s)?.[1];
  assert.ok(protectedLink?.includes(`href="mailto:${site.email}"`));
  assert.ok(home.includes(`datetime="${lastChecked()}"`));
  assert.ok(home.includes(`${facts.hackBrasil.label} ${facts.hackBrasil.value}`));
});
