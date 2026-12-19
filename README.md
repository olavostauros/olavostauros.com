# olavostauros.com

Olavo de Vilhena Lima's personal portfolio. Astro builds a static home page
and a custom 404 for GitHub Pages. Both work without JavaScript.

See the [mission](.agents/docs/MISSION.md) for the audience, the
[specification](.agents/docs/SPECIFICATION.md) for site behavior and
[AGENTS.md](AGENTS.md) for agent guidance and publication permissions.

## Local development

Use npm with the Node version in [mise.toml](mise.toml).

```sh
npm ci
npm run dev
```

## Verification

For documentation changes, `node --test tests/context.test.mjs` checks
local links, heading references and documented `npm run` commands without
building the site.

For the full local checks, run the same steps as the
[Pages workflow](.github/workflows/deploy.yml) after installing dependencies.

```sh
npm run check
npm run build
npm test
npm run test:browser
```

- The build checks for missing sources and stale dates. Use the
  [source checklist](.agents/docs/SPECIFICATION.md#verification) to confirm
  the claims themselves.
- `npm test` checks context links, fact handling and the generated files in
  `dist/`. Rebuild after site changes.
- Browser tests start a local preview and use Chrome to check the mobile
  transfer budget, content, links, layouts, keyboard access, accessibility
  and error routes. Set `CHROMIUM_PATH` for another Chromium executable.
- Use `npm run preview` for manual review. Check privacy, visual quality
  and performance on simulated 4G separately as described in the
  [delivery notes](.agents/docs/SPECIFICATION.md#delivery-and-accessibility).
