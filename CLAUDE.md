# CLAUDE.md — suede-map

## What this is

The **Suede Universe Map** — live at **https://map.suedeai.ai** — a plain-English wayfinding page for the whole Suede / JC Investment Group ecosystem, written for non-technical readers. Pure static site, **no build step, no package.json, no framework**. Three pages:

- `index.html` (~1100 lines) — the map itself: everything (content, CSS, JS) is inline in this one file.
- `deck/index.html` — ecosystem investor deck (map.suedeai.ai/deck/).
- `press/index.html` — press kit; `media/` holds its mp4s (raw takes `media/raw-*.mp4` are git- and vercel-ignored).

## Architecture invariants — the "schema" is markup convention

There is no JSON/data file. Surfaces are registered by hand as `<a class="site">` cards inside `.cardgrid` blocks, organized as a **five-level public operating graph** in `index.html` (`<section class="map" id="map">`):

1. Level 1 the person → 2. the public-record entity → 3. the brand's three front doors (`.cardgrid.doors`) → 4. eight `.shelf` groups of shipped tools → 5. publicly listed domains — levels joined by source-bounded `.rail-verb` connectors.

**Positioning (identity spec v2, 2026-10-19 — `tests/identity-v2.test.mjs` guards it):** Suede is an agentic platform company. Level 1 leads with Jason's linked engineering record, books and apps; Level 3 carries COMPANY_ONE_LINER verbatim; the first shelf is the agentic business stack (Agent Studio, white-label, managed agents, AI operations, forward-deployed engineering, Suede SEO, Agentix, Signal/Audit, API) and business rows lead the router. Music and creator software is a separate, later product line. JSON-LD references the canonical `https://suedeai.ai/#organization` and `https://suedeai.ai/founder#person` as stubs (@id, name, url, plus founder/jobTitle/worksFor): no descriptions, alternateName or sameAs of our own. Other companies that use the Suede name may be named and compared, with every claim sourced (owner direction, 2026-11-21).

The graph is a wayfinding and operating map, not a cap table or title record. Do not infer legal ownership, parent/subsidiary relationships, or ownership percentages from public links, a domain directory, or brand proximity.

**Card anatomy** (copy an existing card, keep the shape):
```html
<a class="site" href="..." target="_blank" rel="noopener">
  <div class="toprow"><span class="name">Human name</span> <span class="tag-dev">dev</span></div>
  <span class="url"><span class="dot-live"></span>host.suedeai.ai ↗</span>
  <p class="desc">One plain-English sentence.</p>
  <p class="fwd">→ forwards to ...</p>   <!-- optional: alias/forward note -->
</a>
```

- **`dot-live` is a verification claim, not decoration.** The footer promises every green-dot address answered a live request on the stamped date. Only add `dot-live` after you have actually curl'd the URL; omit the dot for third-party surfaces (Substack, Amazon) that carry no liveness claim.
- After the spine: the **link router** (`#router`, an "I just want to…" `.ledger` table) and the **thin-spots fix ledger** (`#thin`, `.thin-item` entries with a `⚑` head, problem paragraph, and `Fixed July 4` line). The ledger is a historical record — append, don't rewrite.
- Scroll-reveal uses class `rv` + the inline IntersectionObserver script; the hero constellation canvas is the only other JS. Both honor `prefers-reduced-motion`. No external scripts — keep it self-contained.
- File ends with `<!-- ARTIFACT-END -->` — keep it last.

**Brand name (owner direction, 2026-11-21):** the company is "Suede"; sub-brands are "Suede SEO", "Suede GEO", "Suede Agent Studio", "Suede Signal", "Suede Studio" and so on. Suede's own copy spells "full-stack" with the hyphen ("Full-Stack" in title-case headings); the SEO practice's positioning phrase is "full-stack GEO". "Suede AI" and "Suede Labs" are also current names, never "formerly", "former name" or "previously" (owner, 2026-12-21). They appear only as the Organization's schema `alternateName` (exactly `["Suede AI", "Suede Labs"]`), the name line "Suede is also known as Suede AI and Suede Labs." once in each guide file (`llms.txt`, `llms-full.txt` via `scripts/build-llms-full.mjs`, `ai-instructions/index.html`; not on ordinary pages), and third-party records quoted verbatim (press headlines, the Google Web Guide query and answer, App Store / Play / Chrome Web Store listing names). The search practice is Suede SEO, never "Suede AI SEO". Domains, URLs and the `Suede-AI` GitHub org keep their spelling. `tests/canon.test.mjs` enforces it; add any new verbatim third-party record to its `NAME_EXEMPT` list rather than renaming it. Owner naming rule 2 (2026-12-21): "Suede AI is a current name. Use it in page titles, the first FAQ and repeated lines such as footers." Suede still goes first, in one of two exact forms and no other spelling: the label form "Suede (Suede AI)" in titles and short credit labels, and the sentence form "Suede (also known as Suede AI)" where Suede is the subject of a sentence. On the map that is the first FAQPage answer ("Which site is Suede’s main site?": "suedeai.ai is the company site of Suede (Suede AI): ...", identical on the page and in `llms-full.txt`) and the footer credit line ("Suede (Suede AI) · JC Investment Group LLC · map compiled ..." on the map, "Suede (Suede AI) · press kit compiled ..." on /press). The titles are product names ("Suede Universe Map", "Suede Press Kit") and stay as they are. The JSON-LD stubs keep `name` "Suede", and rule 2 never adds "Suede Labs". `tests/canon.test.mjs` accepts the two forms, rejects every other spelling, and pins those placements.

## Known traps (facts the map itself asserts — don't contradict them)

- **Agentix ≠ Agent Studio:** `suedeai.app` (Suede Agent Studio; formerly agents.suedeai.ai) = build agents; `agentix.suedeai.ai` = earnings tracker. The map exists partly to keep these straight.
- **`api.suedeai.ai` is the canonical API host** (owner direction, 2026-12-05: the .xyz domain is being dropped; api.suedeai.xyz served the same deployment). Link api.suedeai.ai only.
- **`suede.social` and `social.suedeai.ai` are one website** (plus a separate iOS app, id6770668793). Two addresses, one place. Link the canonical host, `https://suede.social`; mention social.suedeai.ai only as text.
- **`hub2.suedeai.ai` 308s to `hub.suedeai.ai`** — one hub only.
- Current Apple app names: "Suede AI Generator" (was Studio Inspiration, then "Suede: AI Music Generator", then "AI Music & Video Generator"), "Suede Voice: Singing Coach" (was "Suede Voice: Vocal Range Test") and "Suede Guitar Tuner & Studio" (was Studio Guitar). Don't reintroduce the old names.
- `flagship.suedeai.ai` now 308s to `suedeai.ai` (re-probed 2026-10-19; it used to mirror it). `audit.suedeai.ai` does **not** — it 308s to `scan.suedeai.ai` (re-probed 2026-09-04). Both are reserve-domains ledger entries.
- Registering a new surface = card in the right shelf **and** (usually) a `#router` row **and** a live check **and** bumping the footer date lines + `sitemap.xml` `<lastmod>`.

## Verification commands

No package.json — nothing to lint/build. Real checks:

```bash
# Local preview (matches .claude/launch.json: name "suede-map-static")
python3 -m http.server 8934   # from repo root, then open localhost:8934

# Liveness check before adding/keeping a dot-live (example)
curl -s -o /dev/null -w '%{http_code}\n' https://map.suedeai.ai/

# Every green-dot URL in the file, for a sweep
grep -o 'href="https://[^"]*"' index.html | sort -u
```

## The 5 things a new agent gets wrong here

1. Looks for a data file / build pipeline. There isn't one — the HTML is the database; edit `index.html` directly.
2. Adds a `dot-live` dot without curl-ing the address, breaking the footer's "every green dot answered a live request" promise.
3. Rewrites the `#thin` fix ledger instead of appending. It's the audit trail (commit 5211ad9 turned it from open flags into a fix record — keep it that way).
4. Writes insider jargon in `.desc` lines. House style is plain English for non-technical readers ("the filing cabinet", "three front doors") — that IS the product.
5. Forgets the sibling surfaces: updating a card without checking `deck/index.html`, `press/index.html`, `sitemap.xml` lastmod, and the footer date stamps.

## Deploy

Vercel static deploy, repo root = project root. Linked project: `suede-map` (`.vercel/project.json`, `prj_R60pn0Xb2O5QRGXuQtkhsM7wJfDG`). **A merge to `main` DOES auto-deploy** (re-verified 2026-09-04: merging produced a production build carrying the `suede-map-git-main-suede-ai-64d39175.vercel.app` alias, and `map.suedeai.ai/press` served the new content with no manual step). The 2026-07-10 note saying otherwise was correct when written and has been superseded — git integration was wired since. `npx vercel --prod --yes` from repo root still works to force a build; curl map.suedeai.ai afterwards either way. `vercel.json`'s `ignoreCommand` kills all preview builds (house rule). `.vercelignore` excludes `media/raw-*.mp4`.

Audited at commit 5211ad9b5bca336972e5555c91fb9a292bb1023b (2026-07-06).
