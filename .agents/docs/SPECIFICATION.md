# Portfolio specification

The [mission](MISSION.md) describes what visitors need. Astro renders
static HTML for GitHub Pages. Both pages load local assets only and run
without client scripts, embeds or tracking.

## Visitor outcomes

- On `/`, show Olavo's portrait, name, location, Jotha Prime role and work.
  At 375 × 667 the role, Hack Brasil result and links to both products
  should be visible without scrolling. Keep contact links keyboard accessible.
- Lead with papiro and its finalist result in the Hack Brasil **Acesso à
  educação** track. Link the award to the official entry. Link separately to
  Usher and Evento Livre. Usher directs visitors to ticket sellers. Omit
  claims about checkout, spending and totals for events or sellers.
- Give open source work its own section. Link Olavo's merged PRs, a public
  example, oikos and the agent's open PRs. Distinguish both authors and states.
- The home page is indexable with canonical URL `https://olavostauros.com/`.
  Missing URLs serve the Portuguese `404.html` with HTTP 404,
  `noindex, nofollow` and a link home. This includes both slash forms of
  `/jotha-prime-pitch` and `/jotha-prime-pitch-poster.webp`. Keep the
  retired campaign out of links, redirects and assets.

## Verification

[Site data](../../src/data/site.ts) holds destinations. Each published
figure in [facts.ts](../../src/data/facts.ts) has a value, label, source and
UTC check date. Open the evidence before refreshing a fact. If a source is
unavailable, keep its date and report the gap. Layout dimensions and other
implementation constants are outside this review.

| Evidence | What to verify |
| --- | --- |
| Olavo's professional profile | Current Jotha Prime role, start month and Senior products. Use only the professional summary. |
| Official Hack Brasil entry | Edition, finalist status and track. |
| papiro | The unfiltered question count must exceed the published lower bound. |
| Usher cities endpoint | Count distinct city slugs in the response's `data` array. |
| KnickKnackLabs | Count Olavo's merged PRs and distinct repositories across all result pages. Separately count open PRs by `knack-oikos`. |

The build rejects blank sources, malformed dates and future dates. A check
is valid through the seventh UTC day after its date. Older checks fail the
build. Development warns instead. The footer reports the oldest check.

## Delivery and accessibility

- The [local checks](../../README.md#verification) exercise the built site.
  Astro templates use strict TypeScript and Tailwind with shared tokens
  in [global.css](../../src/styles/global.css).
- Check 375 px first, then narrower phones, tablet and desktop. Set the
  language to `pt-BR`. Use semantic headings, named links, visible keyboard
  focus and AA contrast. Keep text readable at 200% in both themes.
- Self-host the portrait, illustrations and DM Sans. Target under 150 kB
  transferred on mobile, readable content in under two seconds on simulated
  4G and a mobile Lighthouse performance score of at least 95.
- Preserve the Cloudflare `email_off` markers around the mail link. For
  changes to the portrait, role, award or illustrations, run
  `npm run render:share`, inspect the 1200 × 630 preview and rebuild.
- Before publication, review the diff, assets and generated output for
  privacy. After an authorized release, check the live HTML, email and
  retired URLs on a phone and in Instagram's browser when available.

## Decisions

| Date | Decision |
| --- | --- |
| 2026-12-19 | Replace the pitch with the public portfolio. Retire the pitch and poster using the standard 404. |
| 2026-12-19 | Keep agent guidance in [AGENTS.md](../../AGENTS.md) and task-specific context here. Evaluate visitor outcomes while leaving implementation choices to Codex and subagents. |
