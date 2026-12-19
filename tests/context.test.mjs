import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { relative } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createSatteriMarkdownProcessor } from "@astrojs/markdown-satteri";
import { parse } from "ultrahtml";
import { querySelectorAll } from "ultrahtml/selector";

test("local links, headings and npm scripts in project guidance resolve", async () => {
  const markdown = await createSatteriMarkdownProcessor({ syntaxHighlight: false });
  const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
  const documents = new Map();

  async function visit(file) {
    if (documents.has(file)) return documents.get(file);
    const { code } = await markdown.render(readFileSync(file, "utf8"));
    const document = parse(code);
    documents.set(file, document);

    for (const snippet of querySelectorAll(document, "code")) {
      const text = snippet.children.map((node) => node.value).join("");
      for (const [, name] of text.matchAll(/\bnpm run ([\w:-]+)/g)) {
        assert.ok(Object.hasOwn(scripts, name), `${file} refers to missing npm script ${name}`);
      }
    }

    for (const { attributes: { href } } of querySelectorAll(document, "a[href]")) {
      if (URL.canParse(href) || href.startsWith("//")) continue;
      const url = new URL(href, pathToFileURL(file));
      const target = relative(".", fileURLToPath(url)) || ".";
      const message = `Broken link in ${file}: ${href}`;
      assert.ok(!target.startsWith("..") && existsSync(target), message);
      if (!target.endsWith(".md")) continue;
      const linked = await visit(target);
      if (url.hash) {
        const id = decodeURIComponent(url.hash.slice(1));
        assert.ok(querySelectorAll(linked, "[id]").some((node) => node.attributes.id === id), message);
      }
    }
    return document;
  }

  await visit("AGENTS.md");
  await visit("README.md");
});
