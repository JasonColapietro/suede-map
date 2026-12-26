# Suede Universe Map

This static Vercel site has no package or build step. Edit the HTML directly. Keep CSS and JS inline, respect reduced motion, avoid external scripts and keep `<!-- ARTIFACT-END -->` last. Write plain English for nontechnical readers.

Before changing cards, claims or links, read [map maintenance](docs/map-maintenance.md) for the five levels, company positioning, naming, domain aliases and verification commands.

- The map helps readers navigate. Never infer legal ownership or company relationships from links or domains.
- Register a surface in its shelf in `index.html` and update the `#router` row when applicable. Only use `dot-live` after a real request succeeds on the stamped date. Omit it on third-party surfaces.
- Append to the `#thin` fix ledger. Preserve existing history. Check `deck/index.html`, `press/index.html`, the footer dates and `sitemap.xml` lastmod together.
- Run `node --test tests/*.test.mjs`. Keep raw media private. Merging to `main` deploys the repo root to Vercel without previews. Verify changes at https://map.suedeai.ai/.
