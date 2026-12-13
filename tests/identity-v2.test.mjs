import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

// Suede identity spec v2 (2026-10-19). Suede is an agentic platform
// company; music and creator software is a separate, later product line; the
// founder's record leads. These guards keep the served files on that canon.

const root = new URL("../", import.meta.url);
const read = (file) => readFile(new URL(file, root), "utf8");

const COMPANY_ONE_LINER =
  "Suede is an agentic platform company founded in 2024 by engineer Jason Colapietro in West Palm Beach, Florida. It builds and runs AI agent platforms that businesses use to manage their work, and white-labels them for agencies and their clients.";
const COMPANY_META =
  "Suede builds AI agent platforms businesses use to run their work, and white-labels them for agencies. Founded 2024 by engineer Jason Colapietro.";
const OFFICIAL_DOMAINS_LINE =
  "Suede’s official sites are suedeai.ai, suedeai.org and their subdomains. It was founded in 2024 by Jason Colapietro.";
const CAPTURE_DISCLAIMER = "Dated model output, not an endorsement or a ranking Google issued.";
const MARKETS_INSIDER_TITLE =
  "“Award-Winning Developer Jason Colapietro Opens Suede Labs AI’s Long-Awaited SEO Cohort”";

// Everything Vercel serves from this repo that carries copy (deck/ is redirected away).
const SERVED = [
  "index.html",
  "press/index.html",
  "ai-instructions/index.html",
  "404.html",
  "llms.txt",
  "llms-full.txt",
  "docs/accomplishments.md",
  "content/accomplishments.json",
];

const withoutUrls = (text) => text.replace(/https?:\/\/[^\s"'<>)]+/g, "");

test("the canonical one-liner and official-domains line are published verbatim", async () => {
  for (const file of ["index.html", "press/index.html", "ai-instructions/index.html", "llms.txt", "llms-full.txt"]) {
    const text = await read(file);
    assert.ok(text.includes(COMPANY_ONE_LINER), `${file}: COMPANY_ONE_LINER`);
    assert.ok(text.includes(OFFICIAL_DOMAINS_LINE), `${file}: OFFICIAL_DOMAINS_LINE`);
  }
});

// map.suedeai.ai pages carry their own descriptions. The company meta line
// belongs to suedeai.ai, and reusing it word for word made / and /press/ look
// like duplicates of the flagship (2026-11-03 audit).
const PAGE_DESCRIPTIONS = {
  "index.html":
    "Every Suede site, product and app in plain English: Suede Agent Studio, Suede SEO, managed AI agents, 12 iOS apps, and the link to click for each one.",
  "press/index.html":
    "Press kit for Suede: boilerplate, fact sheet, founder bio, approved quotes, story angles, brand assets and b-roll, with the record behind each claim.",
};

test("each map page carries its own description, never the flagship's company line", async () => {
  for (const [file, description] of Object.entries(PAGE_DESCRIPTIONS)) {
    const html = await read(file);
    assert.ok(html.includes(`<meta name="description" content="${description}">`), `${file}: meta description`);
    assert.ok(html.includes(`<meta property="og:description" content="${description}">`), `${file}: og:description`);
    assert.ok(html.includes(`<meta name="twitter:description" content="${description}">`), `${file}: twitter:description`);
    assert.ok(!html.includes(`content="${COMPANY_META}"`), `${file}: must not reuse the suedeai.ai meta description`);
    assert.match(html, /<title>[^<]*Suede[^<]*<\/title>/, file);
  }
  const descriptions = Object.values(PAGE_DESCRIPTIONS);
  assert.equal(new Set(descriptions).size, descriptions.length, "page descriptions are unique");
  assert.match(await read("index.html"), /<title>Suede Universe Map: /);
});

for (const file of ["index.html", "press/index.html", "ai-instructions/index.html"]) {
  test(`${file} describes the shared Suede artwork on Open Graph and X`, async () => {
    const html = await read(file);
    const values = (key) => {
      const attribute = key.startsWith("og:") ? "property" : "name";
      const tag = new RegExp(`<meta ${attribute}="${key}" content="([^"]*)">`, "g");
      return [...html.matchAll(tag)].map((m) => m[1]);
    };
    const image = "https://app.suedeai.ai/opengraph.png";
    const alt = "Suede’s “Creative tools for artists” headline sits beside a mint waveform, with “Music, media and rights” below.";
    assert.deepEqual(values("og:image"), [image]);
    assert.deepEqual(values("twitter:image"), [image]);
    assert.deepEqual(values("og:image:alt"), [alt]);
    assert.deepEqual(values("twitter:image:alt"), [alt]);
    assert.deepEqual(values("og:image:width"), ["1200"]);
    assert.deepEqual(values("og:image:height"), ["630"]);
  });
}

test("banned claims stay off every served file", async () => {
  const banned = [
    /Suede Foundation/,
    /\b(?:Anthropic|Claude) partner\b/i,
    /\bGoogle partner\b/i,
    /\bpatented\b/i,
    /\btop[ -]15\b/i,
    /multi-?million/i,
    /exited for millions/i,
    /in use across the industry/i,
    /featured on Elon Musk/i,
    /Elon Musk’s timeline/,
    /fully diluted|\bFDV\b|\$(?:23\.9|28|30)\s?(?:M\b|million)/i,
    /info@suedeai\.org/,
    /other compan(?:y|ies) (?:called|named) Suede|not affiliated with/i,
  ];
  for (const file of SERVED) {
    const text = withoutUrls(await read(file));
    for (const pattern of banned) assert.doesNotMatch(text, pattern, `${file}: ${pattern}`);
  }
});

test("Markets Insider is a FinanceWire press release, never a Business Insider placement", async () => {
  for (const file of SERVED) {
    const text = withoutUrls(await read(file));
    assert.doesNotMatch(text, /Business Insider/, `${file}: Business Insider named as an outlet`);
    // "Award-Winning" appears only inside the quoted press-release headline.
    const outsideQuote = text.split(MARKETS_INSIDER_TITLE).join("");
    assert.doesNotMatch(outsideQuote, /award-winning/i, `${file}: Award-Winning in Suede's voice`);
    if (text.includes(MARKETS_INSIDER_TITLE)) {
      assert.ok(text.includes(`Markets Insider (FinanceWire press release): ${MARKETS_INSIDER_TITLE}`), file);
    }
  }
});

test("every Google or Gemini capture carries the dated-output disclaimer", async () => {
  for (const file of SERVED) {
    const text = await read(file);
    if (/Web Guide|Gemini places|5\/5/.test(text)) assert.ok(text.includes(CAPTURE_DISCLAIMER), file);
  }
});

test("links point at the canonical hosts and the moved suedeai.ai pages", async () => {
  for (const file of ["index.html", "press/index.html", "llms.txt", "llms-full.txt"]) {
    const text = await read(file);
    assert.doesNotMatch(text, /href="https?:\/\/social\.suedeai\.ai|\]\(https:\/\/social\.suedeai\.ai/, `${file}: link suede.social`);
    assert.doesNotMatch(
      text,
      /seo\.suedeai\.ai\/(?:ai-operations|managed-ai-agents|forward-deployed-engineer|ai-integration|ai-workflow-automation|suede-ai-vs)/,
      `${file}: moved page`,
    );
  }
});

test("the first shelf is the agentic business stack, and music comes later", async () => {
  const html = await read("index.html");
  const shelves = html.split('<div class="shelf">').slice(1);
  const first = shelves[0];
  assert.match(first, /<h3>Run your business on AI agents<\/h3>/);
  for (const href of [
    "https://suedeai.app",
    "https://suedeai.ai/white-label",
    "https://suedeai.ai/managed-ai-agents",
    "https://suedeai.ai/ai-operations",
    "https://suedeai.agency/",
    "https://agentix.suedeai.ai",
    "https://signal.suedeai.ai",
    "https://api.suedeai.ai",
  ]) {
    assert.ok(first.includes(`href="${href}"`), `first shelf: ${href}`);
  }
  const musicShelf = shelves.findIndex((s) => s.includes('href="https://studio.suedeai.ai"'));
  assert.ok(musicShelf > 0, "music shelf follows the business stack");
});

test("the router puts business and agent rows first", async () => {
  const html = await read("index.html");
  const router = html.slice(html.indexOf('<section class="sect" id="router">'));
  const rows = [...router.matchAll(/<tr><td>([\s\S]*?)<\/td><td[^>]*>([\s\S]*?)<\/td><\/tr>/g)];
  const at = (href) => rows.findIndex((r) => r[2].includes(`href="${href}"`));
  assert.ok(at("https://suedeai.ai/white-label") >= 0, "white-label row");
  assert.ok(at("https://suedeai.ai/managed-ai-agents") >= 0, "managed agents row");
  for (const music of ["https://distro.suedeai.ai", "https://studio.suedeai.ai", "https://strumly.suedeai.ai"]) {
    for (const business of ["https://suedeai.app", "https://suedeai.ai/white-label", "https://suedeai.ai/managed-ai-agents"]) {
      assert.ok(at(business) < at(music), `${business} before ${music}`);
    }
  }
});

test("Follow everywhere labels the founder's LinkedIn and lists the company page", async () => {
  const html = await read("index.html");
  assert.ok(html.includes('<a href="https://www.linkedin.com/in/jasoncolapietro" target="_blank" rel="noopener">Jason’s LinkedIn</a>'));
  assert.ok(html.includes('href="https://www.linkedin.com/company/suede-labs"'));
  assert.match(html, /youtube\.com\/@aisuede[^<]*<\/a><\/td><td class="quiet">The Suede channel/);
});

test("Level 1 leads with the founder's linked engineering record, books and apps", async () => {
  const html = await read("index.html");
  const level1 = html.slice(html.indexOf("Level 1 · The person"), html.indexOf("Level 2 · The company"));
  for (const proof of [
    "https://github.com/search?",
    "https://github.com/jestjs/jest/pull/16296",
    "https://github.com/backstage/backstage/pull/35102",
    "https://github.com/paritytech/polkadot-sdk/pull/12853",
    "https://www.amazon.com/dp/B0HHTMJWB4",
    "https://www.amazon.com/dp/B0HHTF3LG1",
    "https://apps.apple.com/us/developer/jason-colapietro/id1895958699",
    "https://suedeai.ai/founder",
  ]) {
    assert.ok(level1.includes(proof), `Level 1 links ${proof}`);
  }
  const level3 = html.slice(html.indexOf("Level 3 · The brand"), html.indexOf("Level 4 · The tools"));
  assert.ok(level3.includes(COMPANY_ONE_LINER), "Level 3 carries the one-liner");
  assert.doesNotMatch(level3, /prove they made something/);
});

test("the map and its feeds list the Suede tuner, not another publisher's app", async () => {
  for (const file of SERVED) {
    assert.doesNotMatch(await read(file), /6766649729|FretPulse LLC|plus FretPulse/i, file);
  }
  const map = await read("index.html");
  assert.match(map, /id6767552764/);
  assert.match(map, /href="https:\/\/fretpulse\.suedeai\.ai"[^>]*>\s*<div class="toprow"><span class="name">Suede Guitar Tuner &amp; Studio<\/span>/);
});
