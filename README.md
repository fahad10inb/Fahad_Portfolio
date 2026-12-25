# fahad10-portfolio

Personal site of Fahad Fasalu Rahiman, full-stack AI engineer in Dubai. Live at https://fahad10-portfolio.vercel.app

Built with Astro as a static site. The only JavaScript is the clock and the copy-email button; the hero map is SVG and CSS.

- `npm ci && npm run dev` to work on it, `npm run build` to build `dist/`.
- `src/data/site.js`: homepage facts. `src/content/work/*.md`: case studies. `src/content/writing/*.md`: posts.
- `node scripts/build-map.mjs [path to uae-startups]` refreshes `src/data/map.json` (startup positions and counts from the UAE Startup Map).
