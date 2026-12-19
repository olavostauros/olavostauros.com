// Render the portfolio preview locally, with the same assets as the page.
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import { site } from "../src/data/site.ts";
import { facts } from "../src/data/facts.ts";

function asset(path, type) {
  const bytes = readFileSync(new URL(path, import.meta.url));
  return `data:${type};base64,${bytes.toString("base64")}`;
}

const browser = await chromium.launch({ channel: "chrome", executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, offline: true });
  await page.setContent(`<!doctype html>
    <html lang="pt-BR">
      <style>
        @font-face {
          font-family: DM;
          src: url("${asset("../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2", "font/woff2")}");
          font-weight: 100 1000;
        }
        body { margin: 0; padding: 64px 76px; background: #f8f8f4; color: #19201e; font: 550 29px DM; }
        header { color: #515c59; }
        h1 { font-size: 98px; line-height: .99; letter-spacing: -.06em; width: 680px; margin: 48px 0 23px; }
        p { margin: 0; color: #006b4e; font-size: 37px; font-weight: 630; letter-spacing: -.03em; }
        .portrait { position: absolute; width: 316px; top: 110px; right: 76px; border-radius: 50%; }
        footer { display: flex; align-items: center; gap: 14px; margin-top: 54px; border-top: 2px solid #dce1dc; padding-top: 32px; }
        footer img { width: 82px; height: 60px; border-radius: 12px; object-fit: cover; }
        footer div { display: grid; margin-right: 68px; letter-spacing: -.04em; }
        small { font-size: 22px; color: #515c59; letter-spacing: -.015em; }
      </style>
      <header>olavostauros.com</header>
      <img class="portrait" src="${asset("../src/assets/olavo.jpg", "image/jpeg")}" alt="">
      <h1>${site.name}</h1>
      <p>${site.role}</p>
      <footer>
        <img src="${asset("../public/papiro.svg", "image/svg+xml")}" alt="">
        <div><strong>papiro</strong><small>${facts.hackBrasil.label} ${facts.hackBrasil.value}</small></div>
        <img src="${asset("../public/usher.svg", "image/svg+xml")}" alt="">
        <div><strong>Usher</strong><small>Evento Livre</small></div>
      </footer>
    </html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public/portfolio.png" });
} finally {
  await browser.close();
}
