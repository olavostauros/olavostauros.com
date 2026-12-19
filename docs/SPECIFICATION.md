# Specification

Updated 2026-12-19. Read the [mission](MISSION.md) for the purpose of the site.

## Routes

| URL | Content | Search |
|---|---|---|
| `/` | Professional profile, products, recognition, open source and contact links | Indexable, canonical on the apex domain |
| Missing addresses | `404.html` in Brazilian Portuguese with a link home | `noindex, nofollow` |

The retired `/jotha-prime-pitch` route, both slash forms and its video poster
must return 404. Keep the invitation, unlisted video, offer and direct
messaging links out of the portfolio and its assets.

## Home page

1. Show Olavo's portrait, name, location, Jotha Prime role and the work
   he does. Make LinkedIn, GitHub and email accessible by keyboard.
2. Lead with **papiro** and its Hack Brasil finalist recognition. Link
   directly to the product and the official track result. Follow with
   **Usher**, with separate links to the app and Evento Livre. Never imply
   that Usher processes a live ticket purchase.
3. Show Olavo's own merged pull requests for KnickKnackLabs and a concrete
   example. Keep oikos and the agent's open requests separate. Link to
   public search results that work for signed-out visitors.
4. Display the oldest check date across all published facts.

The public content is in Brazilian Portuguese. Keep client data, confidential
projects and operating details out of the site, public files and commit
messages. Review all files and the generated output before a release.

## Verification

Update `src/data/facts.ts` only after opening the corresponding sources.
Each entry has a display value, label, public source and ISO check date.
`assertFresh` rejects missing sources, malformed or future dates and dates
more than seven calendar days old in UTC. Development emits a warning.

| Evidence | Recheck |
|---|---|
| Professional role and start month | Verify the current Jotha Prime role in [Olavo's profile](https://www.linkedin.com/in/olavostauros/). Publish only the professional summary. |
| Award | Confirm the edition, finalist status and track in the [official project entry](https://hackbrasil.com/projetos/papiro). |
| Questions | Read the unfiltered total in [papiro](https://olavostauros.github.io/papiro/). Confirm the display threshold is strictly below that total. |
| Usher coverage | Count distinct city slugs in the `data` array from the [public city endpoint](https://api.eventolivre.com/v1/cities). Do not infer a national event total or the number of active sellers. |
| Personal contributions | Search [merged PRs](https://github.com/search?q=org%3AKnickKnackLabs+author%3Aolavostauros+is%3Apr+is%3Amerged&type=pullrequests) across all pages. Count PRs and distinct repositories for the same author and state. |
| Agent activity | Count [open requests by the agent](https://github.com/search?q=org%3AKnickKnackLabs+author%3Aknack-oikos+is%3Apr+is%3Aopen&type=pullrequests) separately. |

The portfolio needs no API keys or network calls during rendering. Keep
the links in `src/data/site.ts` aligned with these sources.

## Delivery and accessibility

- Astro, TypeScript in strict mode, Tailwind CSS and npm. Keep React
  reserved for interactive islands. No scripts or tracking on either route.
- Self-host the portrait, illustrations and DM Sans. Keep the mobile page
  below 150 kB transferred, readable in under two seconds on simulated 4G
  and at or above 95 for mobile Lighthouse performance.
- Set `lang="pt-BR"`, semantic headings, visible keyboard focus, accessible
  link names, AA contrast and light and dark themes. Check 375 px first,
  then 320 px, tablet and desktop. Check enlarged text and no JavaScript.
- Preserve the [Cloudflare exclusion markers](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/#prevent-cloudflare-from-obfuscating-email)
  around the mail link. Verify the deployed HTML after any authorized
  release, including an actual mobile browser and Instagram's in-app browser.
- Regenerate the 1200 × 630 sharing image with `npm run render:share` after
  relevant copy or artwork changes. Keep it distinct from the retired image.
- Run the [local checks](../README.md#verification). GitHub Pages publishes
  from the public repository through `.github/workflows/deploy.yml`.
  Olavo's go-ahead is required before a push, deployment or DNS change.

## Decisions

| Date | Decision |
|---|---|
| 2026-10-09 | Adopt Astro with static output, React islands, Tailwind and GitHub Pages on the custom domain. Keep the original pitch unlinked and out of search. |
| 2026-10-12 | Exclude Plantão and links to its site and repositories. Keep open agent PRs distinct from Olavo's merged work. |
| 2026-12-19 | Review privacy manually before publication. No local configuration or repository secret is required for this review. |
| 2026-12-19 | Replace the placeholder with a mobile-first portfolio. Use the approved audit, professional profile and verified public sources for the current role, recognition and product copy. |
| 2026-12-19 | Retire the pitch and poster. Serve the standard 404 at the old address with no redirect or replacement invitation. |
| 2026-12-19 | Link directly to papiro, Hack Brasil, Usher and the public contribution search. Omit volatile event and seller counts. Report the earliest check in the footer. |
| 2026-12-19 | Use Olavo's public GitHub portrait locally, with original product illustrations, a dedicated sharing image and a static email link. |

## DNS snapshot from 2026-10-09

The settings below are historical. The registry expiration date was
confirmed on 2026-12-19. The registrar's current auto-renew setting was
not verified.

- **Registrar:** Namecheap, registered until **2026-12-31**, auto-renew
  **off**. Nameservers: `celine.ns.cloudflare.com`, `rex.ns.cloudflare.com`.
- **DNS:** Cloudflare (Free plan), every record **DNS only** (grey cloud).
  GitHub Pages issues its own Let's Encrypt certificate, which needs the
  records unproxied. DNSSEC is off.
- **Records:**
  - `@` A 185.199.108–111.153 and AAAA 2606:50c0:8000–8003::153 (GitHub
    Pages); `www` CNAME `olavostauros.github.io`.
  - `_github-pages-challenge-olavostauros` TXT: GitHub domain verification
    (the domain is verified on the olavostauros account, which blocks
    takeover by other accounts). Keep it.
  - `resend._domainkey` TXT, `send` TXT (SPF), `send` MX: Resend email. Keep.
  - CAA for letsencrypt.org, pki.goog, sectigo.com.
  - `_domainconnect` CNAME to Vercel: left over from the Vercel scan, safe
    to delete.
- **Before:** nameservers were Vercel's (`ns1/ns2.vercel-dns.com`); the
  Vercel team still lists the domain but no longer serves it.
