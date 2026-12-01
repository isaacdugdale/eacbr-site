# CLAUDE.md — Effective Altruism Canberra (`eacbr.au`)

## Overview
Static GitHub Pages website for **Effective Altruism Canberra** (`https://eacbr.au/`), hosted from `github.com/isaacdugdale/eacbr-site`.

Files:
- `index.html` — Main single-page site (HTML, CSS, and JS in one self-contained file).
- `code-of-conduct.html` — Code of Conduct page (adapted from EAGxAustralasia, CEA's guiding principles, and EA Melbourne), linked from the footer.
- `favicon.svg` — Site icon (kept in sync with the inline `.brand-mark` SVG in `index.html` and `code-of-conduct.html`).
- `CNAME` — Custom domain (`eacbr.au`). Do not edit or delete.

## Core constraints
- **Zero-build static HTML:** Keep pages self-contained with no build tools, bundlers, or external JS frameworks. Organisers sometimes edit `index.html` directly in GitHub's web editor or via LLM copy-paste, so keep it compact and readable.
- **Events live on Luma:** Upcoming events appear automatically via the Luma embed. Never hardcode event dates into `index.html`.
- **Keep `favicon.svg` and `.brand-mark` in sync** across `index.html` and `code-of-conduct.html` if the logo mark changes.

## Integrations — do not break
1. **Luma calendar embed:**
   - Embed URL: `https://luma.com/embed/calendar/cal-GEkdsaXIyrTg3vf/events`
   - Calendar link: `https://luma.com/eacbr`
   - Keep the iframe eager-loaded (do not add `loading="lazy"`, as it sits above the fold).
2. **Dual-list newsletter signup (`#sub-form`):**
   - A single submission signs visitors up to two lists:
     - **EA Canberra (Kit):** `POST https://app.kit.com/forms/10267214/subscriptions` with `FormData` fields `email_address`, `fields[first_name]`, `fields[last_name]`.
     - **EA Australia:** Hidden form POST into `<iframe name="eaa-sink">` targeting `https://donations.effectivealtruism.org.au/newsletter/` with fields `first_name`, `last_name`, `email`, `website`.
   - Preserve `CONFIG.kitFormId` (`"10267214"`), `CONFIG.eaa`, the `website` honeypot field, button disable-on-submit, and `mailto:effective.altruism.canberra@gmail.com` error fallback.
3. **Contact, Slack, 1-on-1 coffee & Acknowledgement:**
   - Contact email: `effective.altruism.canberra@gmail.com` (forwards to Isaac's work inbox — used for 1-on-1 coffee requests, "Email for Slack", visitor inquiries, and Code of Conduct reports).
   - Preserve the Ngunnawal Acknowledgement of Country in the footer verbatim.

## Voice & copy guidelines
- **Australian English (`en-AU`)**, plainspoken, calm, and human.
- Audience includes ANU students, public servants, EA Australia staff, and other Canberrans.
- When naming cause areas, keep the order: **global health, animal welfare and AI safety**.
- **Avoid:** startup/charity hype, jargon, decorative numbering (`01 / 02 / 03`), bold-lead-in list clichés (`**Practical.** ...`), and invented facts (such as specific venues or schedules not already on the page).

## Visual design notes
- **Civic editorial aesthetic:** warm archival paper `#f6f3ee`, deep navy `#12284a` / `#0d1f3a`, accessible teal `#0a7487` (WCAG AA ~5.3:1 with white text; hover `#085d6c`).
- **Typography:** `Merriweather` (700/900) for headings, `Source Sans 3` (400/600/700) for body/UI.
- **Accessibility:** Maintain `:focus-visible` outlines, `scroll-margin-top` offsets for the sticky header (`88px` desktop, `124px` mobile), native `<details>` FAQ, and `@media (prefers-reduced-motion: reduce)`.

## To-do
- [ ] **Add real people photos (and optional named organiser strip):** Add 1–2 genuine photos from EA Canberra dinners/events to lower first-event anxiety and make the page feel warmer and more human.
- [ ] **Code of Conduct follow-up:** Optionally add an anonymous reporting form or named local welfare contact to `code-of-conduct.html` if EA Canberra sets those up later.
