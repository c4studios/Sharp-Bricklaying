# Sharp Bricklaying

Client site for Sharp Bricklaying, Perth. Brain `client_id`: `sharp`. Retainer on a prepaid annual care plan.
Live at https://sharpbricklaying.com.au. Static HTML, no framework, GSAP from npm. The contact form posts to `api/send-email.js`, a Vercel function that sends through Resend to luke@sharpbricklaying.com.au.

## The brain
The C4 business database is Cloudflare D1, id `8bb6ab46-8e88-47f8-adff-16316dd2f03e` (MCP tool `d1_database_query`).
Read it before asserting any business fact: `SELECT * FROM clients WHERE id = 'sharp'`, and `site_issues` for open faults.
Before finishing a session that changed anything here, append a row to `work_log` (repo, client_id, what, why, files, shipped, verified_how).
The database wins over this file and every other markdown file.

## How it deploys
Vercel, project `sharp-bricklaying`, git-linked to `c4studios/Sharp-Bricklaying`. A push to `main` deploys. There is no `.vercel` folder here and none is needed.

## Page structure
The site is multi-page as of 6 Sep 2026. Routes come from directories, not from Vercel rewrites, so `/gallery` is `gallery/index.html`. Keep that pattern for anything new.

- `index.html` — hero, services, about, a three-project **featured work** teaser, a contact band. It no longer holds the portfolio or the enquiry form.
- `gallery/index.html` — the full portfolio: the two standalone groups plus the tabbed job panels. This is where gallery work goes now, not `index.html`. New jobs (24 tabs as of 18 Nov 2026) go in `images/<Job>, <Suburb>/` named with Luke's own labels, photos resized to 1600px on the long edge and re-saved without metadata (WhatsApp photos of client homes can carry location data), then registered in the validator's folder list; a video also needs a poster in `posters/` and an `assertPanelHasVideoFolder` line. On phones the tab list is two columns (end of `styles.css`).
- `contact/index.html` — the enquiry form, contact details, and the "what to send" guidance.
- `services/index.html` — the full services page (24 Oct 2026), Luke's long copy written for SEO ("Architectural Brickwork Perth"). Every Services link in the nav, mobile menu, footer and article topbar points here; the home page keeps its short service cards plus a "See all our services" link. The validator fails if any Services link points back at `#services`. Photos are WebP copies in `images/services/`, not in the gallery folders (those are counted by the validator).
- `partners/index.html` — Sharp's brand deals (Mudboards Australia, BrickieGrip, BT Engineering, Elev8 Workwear, TitanSox), live 14 Oct 2026. Each brand row can carry a tagline (`.partner__role`, Luke's words) and a three-photo strip (`.partner__shots`, files in `images/partners/`). Adding a brand means a row with an id, a link in both Affiliates dropdowns on every nav page, and the validator's dropdown list. Write-ups are Luke's own words. Linked from the "Affiliates" dropdown in the main nav and mobile menu (each brand row has an id the dropdown anchors to). The footer Sponsors & Affiliates block was removed on 15 Oct 2026 at Luke's request; don't rebuild it.
- `careers/index.html` — the hiring page, live 15 Oct 2026. Its application form reuses the contact form handler via `data-form="application"`; `api/send-email.js` then sends role and experience with the subject "Job application: <role> — <name>". Linked from the main nav, the mobile menu and the footer Navigate list. With seven nav items the bar tightens between 901px and 1180px (see the end of `styles.css`); re-measure the gap to the logo if you add another item.
- `articles/` — the Site Notes section. The first live article is `articles/wa-brick-shortage/` (8 Oct 2026); the second is `articles/brick-front-wall-approvals/` (written 2 Nov, approved by Luke 28 Nov, live 29 Nov 2026). Deliberately uses its own chrome (`css/articles.css`, `.site-topbar`) rather than the main nav, because it is a reading surface. If you unify it, `styles.css` sets `section { opacity: 0 }` and relies on `main.js` to reveal, so article sections would vanish without that script. A new article is a directory with its own `index.html` (copy the head, topbar and footer from an existing one), an entry at the top of `articles/index.html` plus a `BlogPosting` in that page's JSON-LD, a sitemap URL, a no-slash redirect in `vercel.json`, and its path in the validator's `articleFiles` list. `npm test` fails if the directory isn't registered there, or if a registered article is missing from the listing or the sitemap, has the wrong canonical, or points at an image (srcset and og:image included) that doesn't exist. It doesn't check the JSON-LD or the redirect. Photos go in `images/articles/<slug>/` as a JPEG plus 720 and 1280 WebP, re-saved without metadata.
- `_drafts/` — written but not client-approved. Excluded from the deployment by `.vercelignore`, and the validator fails if that line goes missing or if anything served links into it. **Nothing goes live under Sharp's name until Luke has asked for it.** The first article was published on 6 Sep 2026 and pulled the same day for exactly this reason.

**Pages below the root reference assets root-relative** (`/images/…`, `/css/…`, `/js/…`). A relative `images/…` on `/gallery` resolves to `/gallery/images/…` and 404s. `index.html` is at the root so it keeps relative paths.

The nav and footer are duplicated across six files (`index.html`, `gallery/`, `contact/`, `partners/`, `careers/`, `services/`) with no build step. Change one, change all six, and keep the markup identical. The footer brand column carries the Master Builders WA member badge (Luke asked 17 Nov 2026): MBAWA's "Reversed" artwork at `images/memberships/mbawa-member-reversed.png`, a white plate with see-through lettering made for dark backgrounds. The "Mono" file in his pack has see-through lettering on black and vanishes on the charcoal footer, so don't swap it in. The article pages carry the badge in their own footer too, and the validator fails if the six main pages, the articles list or any registered article loses it. Footer headings are `h3` (changed from `h4` on 15 Oct 2026 so the heading order does not skip a level). New pages are easiest to build by copying the head, nav and footer from an existing inner page.

## Traps in this repo
`_headers` and `_redirects` are Netlify syntax. Vercel ignores both completely. Headers go in `vercel.json`, which already carries `X-Frame-Options: DENY` and `frame-ancestors 'none'` (shipped 4 Sep 2026, verified live with curl). Add any new header there, not to `_headers`.

`Sharp Bricklaying.html` at the root is an old export, tracked in git, still mentioning .net. It is not the source of anything. Leave it unless the job is to delete it.

**Vercel publishes every file in the repo that `.vercelignore` does not list.** Until 15 Oct 2026 that included this file, the old export, the build scripts, `src/` and `uploads/`. They are excluded now and the validator fails if any exclusion goes missing. Anything new that is repo-only (notes, scripts, raw uploads) goes in `.vercelignore` too.

Two ABNs appear on the invoice; only one is the paying entity. Check the brain before quoting either.

The About section photo has `luke@sharpbricklaying.net` burned into the image. It cannot be fixed in code and needs a replacement photo from Luke.

## Checks before you push
`npm test` runs `scripts/validate-content.js`. It is strict on purpose: every image and video in a registered folder must appear in the matching panel with exact counts, the canonical of each page must be the `.com.au` URL, every page must link to `/gallery`, `/contact` and `/articles/`, no served file may contain the string `sharpbricklaying.net` or the words "in and out" (Luke's term for the open bond is **hit and miss**; he asked on 28 Nov 2026 for it everywhere), and **no served page may contain `[PLACEHOLDER`**. That last rule is the gate for pages waiting on client content: build them with visible placeholders on a branch, and `npm test` refuses them until the content is in. Update the validator whenever gallery markup or media changes.

Serve with `npm run dev` (`npx serve -l 3000`). Root-relative paths break under `file://`, so never verify by opening the file directly.

**`npx serve` is more forgiving than Vercel.** It resolves `/foo` to `foo.html`; Vercel does not, and `cleanUrls` is off. An extensionless link can pass locally and 404 in production, which is exactly how the first article shipped broken on 6 Sep 2026. Every route is a directory with an `index.html`, and the validator now checks that every internal link and every sitemap URL resolves to a real file. After any push, curl the live URL rather than trusting the local server.

**`npx serve` also sends none of the security headers in `vercel.json`.** The Content-Security-Policy there is `script-src 'self'`, `style-src 'self' 'unsafe-inline'`, `font-src 'self'`. On Vercel that means an inline `<script>` in a page does nothing (put it in a `.js` file), and a Google Fonts `<link>` is refused, so fonts must be self-hosted as the live site does in `/fonts/`. Both work locally and fail silently on Vercel. The redesign demo hit all of this on its first preview, 10 Dec 2026, along with two logo files that 404ed on Vercel only. Both have a plus sign in the file name, which appears to be the cause. Open the preview in a browser and read the console before calling anything checked.

## Standing rules that bite here
Never fabricate a testimonial, review or figure. Use a visible `[PLACEHOLDER]` marker instead.
Verify in a real browser or with curl before reporting anything as done. Reading the source is not verification.
Never `git add -A`. Stage the files you changed by name.
