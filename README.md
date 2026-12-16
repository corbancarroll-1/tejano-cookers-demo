# Tejano Cookers BBQ & Catering Co.: demo site

5750 Williams Dr, Georgetown TX 78633 (confirm; a 2020 story said 3900 Shell Rd) · (512) 661-1418 · 5.0 (45)

No-build static site (HTML/CSS/JS). Open `index.html` through any static server to preview.

## Pain points it fixes
- Sells out most days with no way to see what's left before driving over
- Hours only in a 2020 news story
- Catering since 1999 but no catering page
- No posted prices (one reviewer was shocked by an $18 sandwich)

## Look
Alfa Slab One + Libre Franklin. Smoke black, butcher paper, ember, mustard. Live pit board (data/board.json), menu with dotted price leaders, catering quote form.

## Owner edits
- Hours: `data/hours.json` (live open/closed pill and today's row work it out in Central Time).
- Pit board: `data/board.json`.

## To confirm with the owner (tagged on the page)
- Current address
- Hours (2020: Tue to Fri 6 to 6, Sat 7 to 6)
- All prices
- Catering set-up/serving

## Built in
- Strict CSP (no inline JS/CSS, no third-party hosts), security headers in `_headers` and `vercel.json`, self-hosted OFL fonts.
- WCAG AA: semantic landmarks, skip link, keyboard tabs and menu, labelled forms with inline errors, axe-core: 0 violations. All motion off under `prefers-reduced-motion`.
- Forms are demo only (client-side checks + honeypot, nothing sent). Wire to a real endpoint and validate server-side before launch.
- Photos: none yet. Real photos from the business's Google/Facebook listing get added next.
