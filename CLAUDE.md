# CLAUDE.md — Effective Altruism Canberra (`eacbr.au`)

## Overview
Static GitHub Pages website for **Effective Altruism Canberra** (`https://eacbr.au/`), hosted from `github.com/isaacdugdale/eacbr-site` and edited locally at `/Users/isaacdugdale/Documents/Claude/Projects/EACBR/EACBR-Site` (shared between Gemini/Antigravity and Claude Code).

Files:
- `index.html` — Main single-page site (HTML, CSS, and JS in one self-contained file, including light/dark mode).
- `code-of-conduct.html` — Code of Conduct page (adapted from EAGxAustralasia, CEA's guiding principles, and EA Melbourne with permission), linked from the footer.
- `404.html` — Branded fallback page for mistyped URLs.
- `favicon.svg` — Site icon (kept in sync with `apple-touch-icon.png` and the inline `.brand-mark` SVG in `index.html`, `code-of-conduct.html`, and `404.html`).
- `apple-touch-icon.png` — 180×180 PNG touch icon and JSON-LD `Organization.logo` (kept in sync with `favicon.svg`).
- `og-image.jpg` — 1200×630 social preview card for Open Graph / Twitter Cards.
- `robots.txt` / `sitemap.xml` — Search engine discovery files.
- `events.json` — Upcoming events synced automatically from EA Canberra (`luma.com/eacbr`) and PauseAI Australia (`luma.com/pauseaiaustralia`, Canberra tag) via `.github/workflows/sync-events.yml` and `scripts/sync-events.mjs`.
- `_config.yml` — Excludes `CLAUDE.md`, `AGENTS.md`, `.DS_Store`, `.gitignore`, and `scripts` from GitHub Pages publishing.
- `CNAME` — Custom domain (`eacbr.au`). Do not edit or delete.
- `.gitignore` — Ignores `.DS_Store`.
- `CLAUDE.md` / `AGENTS.md` — Shared project rules, processes, and to-dos for both Claude and Gemini/Antigravity.

## Working process (Gemini, Claude & GitHub Desktop)
1. **Sync first:** Before starting any edit, pull latest from `origin/main` (click **Fetch origin / Pull origin** in GitHub Desktop, or run `git pull`). This avoids merge conflicts when switching between Gemini, Claude, and GitHub's web editor.
2. **Edit locally, preview locally:** Let Gemini or Claude edit files directly in `/Users/isaacdugdale/Documents/Claude/Projects/EACBR/EACBR-Site`. Preview in Chrome via `python3 -m http.server 8000` → `http://localhost:8000` (so `/` and `code-of-conduct.html` behave identically to `eacbr.au`).
3. **Commit & push via GitHub Desktop:** Review the visual diff in GitHub Desktop, verify there are no conflict markers (`<<<<<<<`), then click **Commit to main** → **Push origin**. Live `eacbr.au` updates in ~1 minute.
4. **Events live on Luma:** Never hardcode event dates in `index.html`. Add or update events on the EA Canberra Luma calendar (`https://luma.com/eacbr`) and they appear on the site automatically.
5. **Collaborator access:** Adding someone under GitHub **Settings → Collaborators** gives Write (edit/push) access on this personal repo. For multiple full Admins, transfer the repo to a free GitHub Organization. Co-organisers posting events also need Luma Calendar Admin access.

## Core constraints
- **Zero-build static HTML:** Keep pages self-contained with no build tools, bundlers, or external JS frameworks. Organisers should still be able to read or tweak `index.html` directly if needed.
- **Keep `favicon.svg`, `apple-touch-icon.png`, and `.brand-mark` in sync** across `index.html`, `code-of-conduct.html`, and `404.html` if the logo mark changes.

## Integrations — do not break
1. **Luma events feed (`events.json` + fallback embed):**
   - Primary feed: `index.html` renders `events.json` directly into `#events-mount` (EA Canberra events first, then a delineated "Also in Canberra" box for Canberra-tagged events from PauseAI Australia's Luma calendar `cal-gnpo62PdSdau7KQ` / `https://luma.com/pauseaiaustralia`, with ACT/Canberra address filtering to ignore accidental city mistags).
   - Sync job: `.github/workflows/sync-events.yml` runs `node scripts/sync-events.mjs` every 6 hours (plus manual `workflow_dispatch`) and commits `events.json` only when events change.
   - Fallback embed: If `events.json` fails to load or JS is disabled, `index.html` falls back to the Luma iframe (`https://luma.com/embed/calendar/cal-GEkdsaXIyrTg3vf/events`).
   - Calendar link: `https://luma.com/eacbr`
2. **Dual-list newsletter signup (`#sub-form`):**
   - A single submission signs visitors up to two lists:
     - **EA Canberra (Kit):** `POST https://app.kit.com/forms/10267214/subscriptions` with `FormData` fields `email_address`, `fields[first_name]`, `fields[last_name]`.
     - **EA Australia:** Hidden form POST into `<iframe name="eaa-sink">` targeting `https://donations.effectivealtruism.org.au/newsletter/` with fields `first_name`, `last_name`, `email`, `website`.
   - Preserve `CONFIG.kitFormId` (`"10267214"`), `CONFIG.eaa`, the `website` honeypot field, button disable-on-submit, and `mailto:effective.altruism.canberra@gmail.com` error fallback.
3. **Contact, Slack, 1-on-1 coffee & Acknowledgement:**
   - Contact email: `effective.altruism.canberra@gmail.com` (forwards to Isaac's work inbox — used for 1-on-1 coffee requests, "Email for Slack", visitor inquiries, and Code of Conduct reports).
   - Preserve the Ngunnawal and Ngambri Acknowledgement of Country in the footer verbatim.
4. **Analytics & UTM tracking:**
   - **Cloudflare Web Analytics:** Verbatim `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "980c959dd97a4c058dc6119b0e35e2df"}'>` right before `</body>` in `index.html`, `code-of-conduct.html`, and `404.html`. Cookieless, no banner needed.
   - **Outbound UTMs:** Links from `eacbr.au` to `effectivealtruism.org.au` and `luma.com/eacbr` use `utm_source=eacbr&utm_medium=referral&utm_campaign=eacbr_site&utm_content=<placement>` (keep `data-print-url` clean for printouts; do not tag the Luma embed iframe, privacy policy, or JSON-LD `sameAs`).
   - **Inbound UTMs:** `index.html` captures `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` in `sessionStorage` (`eacbr-utm`) and forwards any present values to `CONFIG.coffeeWebhook` on coffee signups.

## Voice, copy & layout decisions (do not regress)
- Follow `/Users/isaacdugdale/Documents/Claude/Projects/About Me/website-copy-style.md` for all site copy (zero em/en dashes, plain short sentences, Australian English, practical metadata up front, no hype or urgency).
- **Australian English (`en-AU`)**, plainspoken, calm, and understated.
- Audience includes **ANU students, public servants, EA Australia staff**, and other Canberrans.
- **Hero:** Heading is *"For Canberrans who want to do more good"*. Keep it button-free — do **not** re-add redundant "See the next event" / "Get event emails" buttons in the hero (events are right beside it and `Subscribe` is in the sticky header).
- **Cause areas:** Mention **global health, animal welfare and AI safety** in that exact order, slim and non-duplicative.
- **Get involved:** 2×2 card grid (`Come to a dinner`, `Grab a 1-on-1 coffee`, `Take the Intro Course`, `Get event emails`) plus the **Email for Slack** line underneath.
- **What to expect:** Plain bullet points (`ul.expect-list` with subtle teal markers) — do **not** use circled checkmarks/ticks.
- **Common questions (FAQ):** Native `<details>` accordion covering prior reading, who usually comes, dinner format (free to attend, buy your own food/drinks), and visiting Canberra. **Do not add an "Is it political?" question.**
- **Avoid:** startup/charity hype, jargon, decorative numbering (`01 / 02 / 03`), bold-lead-in list clichés (`**Practical.** ...`), and invented venues or schedules.

## Visual design notes
- **Civic editorial aesthetic:** warm archival paper `#f6f3ee`, deep navy `#12284a` / `#0d1f3a`, accessible teal `#0a7487` (WCAG AA ~5.3:1 with white text; hover `#085d6c`).
- **Typography:** `Merriweather` (700/900) for headings, `Source Sans 3` (400/600/700) for body/UI.
- **Accessibility:** Maintain `:focus-visible` outlines, `scroll-margin-top` offsets for the sticky header (`88px` desktop, `124px` mobile), native `<details>` FAQ, and `@media (prefers-reduced-motion: reduce)`.

## To-do
- [ ] **Link to EA ANU:** Add a link to the EA ANU website once it is ready.
- [ ] **Add real people photos (and optional named organiser strip):** Add 1–2 genuine photos from EA Canberra dinners/events to lower first-event anxiety and make the page warmer.
- [ ] **Code of Conduct follow-up:** Optionally add an anonymous reporting form or named local welfare contact to `code-of-conduct.html` if EA Canberra sets those up later.
- [ ] **Optional PR previews:** Connect `github.com/isaacdugdale/eacbr-site` to Cloudflare Pages or Netlify (free, zero build command) for automatic live preview URLs on Pull Requests while keeping `eacbr.au` on GitHub Pages.
- [ ] **Optional multi-admin setup:** Transfer `eacbr-site` to a free GitHub Organization when adding a co-organiser who needs full Admin access.
