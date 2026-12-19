# olavostauros.com

Olavo de Vilhena Lima's personal portfolio. Astro builds static HTML for
GitHub Pages. The portfolio and custom error page work without JavaScript.

Read [AGENTS.md](AGENTS.md), the [mission](docs/MISSION.md) and the
[specification](docs/SPECIFICATION.md) before changing the site.

## Local development

Use the Node version in `mise.toml` and npm.

```sh
npm ci
npm run dev
```

## Verification

Check the primary sources in `src/data/facts.ts` before updating any value
or date. A production build rejects unverified dates, missing sources and
facts more than seven days old. The [source checklist](docs/SPECIFICATION.md#verification)
explains how to reproduce the counts.

```sh
npm run check
npm run build
npm test
npm run test:browser
npm run preview
```

The browser checks use an isolated local Astro preview and Chrome. Set
`CHROMIUM_PATH` to use another Chromium executable. Run `npm run render:share`
when the portrait, role, award or illustrations change. Review the resulting
`public/portfolio.png` and rebuild.

Pushing to `main` normally publishes to GitHub Pages. Obtain Olavo's approval
before pushing, deploying or changing DNS.
