import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

// Estate canon, 2026-09-19. Name ruling 2026-11-21: "Suede" is the one
// company name. Naming rules 2026-12-21: "Suede AI" and "Suede Labs" are also
// current names, never "formerly"; they appear only as the schema
// alternateName (exactly ["Suede AI", "Suede Labs"]) and the one name line,
// "Suede is also known as Suede AI and Suede Labs.", in each guide file. The
// current contribution record and the September 2026 snapshot are distinct.
// The kernel USB/IP patch remains separate at Public upstream v7 (under
// review, not merged), twelve iOS apps on Jason's developer page (8 Android apps on
// Google Play), recounted 2026-12-09.
//
// Identity spec v2 (2026-10-19): this map is a satellite. It references the
// canonical Organization and Person by @id and never mints its own values for
// them (no description, no alternateName, no competing sameAs). The canonical
// nodes live on suedeai.ai.

const root = new URL("../", import.meta.url);
const read = (file) => readFile(new URL(file, root), "utf8");
const HTML = ["index.html", "press/index.html", "deck/index.html"];
const SERVED = [...HTML, "llms.txt", "README.md"];

const graphOf = (html) =>
  JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];

// Full nodes first; the deck nests its Organization inside WebPage.about.
const findById = (graph, id) =>
  graph.find((node) => node["@id"] === id) ??
  graph.map((node) => node.about).find((about) => about?.["@id"] === id && about.name);

test("accomplishments.json is the byte-identical canonical copy", async () => {
  const bytes = await readFile(new URL("content/accomplishments.json", root));
  // 2026-10-21: add the source-linked personal training credential record.
  // 2026-10-26: clarify the Amazon book formats; preserve the other records.
  // 2026-11-15: add the Clutch Top 30 Florida / Top 50 US AI consultants ranking.
  // 2026-11-21: name the company Suede; third-party headlines stay verbatim.
  // 2026-12-04: link Suede Agent Studio at suedeai.app, its canonical host.
  // 2026-12-05: remove an unrelated app from the public portfolio record.
  // 2026-12-09: recount the apps: 12 iOS, 8 Android, 2 Chrome extensions.
  // 2026-12-09: every listing is a Suede app; Chrome names and descriptions
  // word for word; Apple's page lists twelve apps; two more coverage links;
  // the Indie Hackers capture (original page gone) shows on the coverage card.
  assert.equal(
    createHash("sha1").update(bytes).digest("hex"),
    "12d59e188e76536d4437c18fc8fb28487b3b0d07",
  );
});

const ORG_STUB_KEYS = new Set(["@type", "@id", "name", "url", "founder", "alternateName", "parentOrganization", "address", "hasMerchantReturnPolicy"]);
const PERSON_STUB_KEYS = new Set(["@type", "@id", "name", "url", "jobTitle", "worksFor"]);

test("Organization schema matches the confirmed canonical company profile", async () => {
  for (const file of HTML) {
    const org = findById(graphOf(await read(file)), "https://suedeai.ai/#organization");
    assert.ok(org, `${file}: expected the Suede organization node`);
    assert.equal(org.name, "Suede", file);
    assert.equal(org.url, "https://suedeai.ai", file);
    for (const key of Object.keys(org)) assert.ok(ORG_STUB_KEYS.has(key), `${file}: Organization stub carries ${key}`);
    assert.deepEqual(org.alternateName, ["Suede AI", "Suede Labs"], file);
    assert.equal(org.parentOrganization?.name, "JC Investment Group LLC", file);
    assert.equal(org.address?.streetAddress, "138 Victorian Lane", file);
    assert.equal(org.address?.addressLocality, "Jupiter", file);
    assert.equal(org.address?.postalCode, "33458", file);
    assert.equal(org.hasMerchantReturnPolicy?.merchantReturnDays, 90, file);
    if (org.founder) assert.deepEqual(org.founder, { "@id": "https://suedeai.ai/founder#person" }, file);
  }
});

test("Person schema is a reference stub with the one canon jobTitle", async () => {
  for (const file of ["index.html", "press/index.html"]) {
    const person = findById(graphOf(await read(file)), "https://suedeai.ai/founder#person");
    assert.ok(person, `${file}: expected the founder Person node`);
    assert.equal(person.name, "Jason Colapietro", file);
    assert.equal(person.url, "https://suedeai.ai/founder", file);
    assert.equal(person.jobTitle, "Founder and CEO, Suede", file);
    assert.deepEqual(person.worksFor, { "@id": "https://suedeai.ai/#organization" }, file);
    for (const key of Object.keys(person)) assert.ok(PERSON_STUB_KEYS.has(key), `${file}: Person stub carries ${key}`);
  }
});

test("no schema node lists the canonical name \"Suede\" as an alternate name", async () => {
  for (const file of [...HTML, "ai-instructions/index.html"]) {
    const html = await read(file);
    assert.doesNotMatch(html, /"alternateName":\s*(?:"Suede"|\[[^\]]*"Suede"[,\]])/, file);
  }
});

// Owner naming rule 2 (2026-12-21): "Suede AI is a current name. Use it in
// page titles, the first FAQ and repeated lines such as footers." Suede goes
// first, in one of two exact forms: the label form "Suede (Suede AI)" for
// titles and credit lines, and the sentence form "Suede (also known as Suede
// AI)" where Suede is the subject of a sentence. Nothing else.
const NAME_FORMS = [/Suede \(Suede AI\)/g, /Suede \(also known as Suede AI\)/g];
const withoutNameForms = (text) => NAME_FORMS.reduce((out, form) => out.replace(form, ""), text);

test("no Suede AI or Suede Labs name in titles, meta, Open Graph, or Twitter cards", async () => {
  for (const file of HTML) {
    const html = await read(file);
    const head = [
      ...html.matchAll(/<title>[^<]*<\/title>|<meta\s[^>]*content="[^"]*"[^>]*>/gi),
    ].map((m) => m[0]);
    for (const tag of head) assert.doesNotMatch(withoutNameForms(tag), /Suede (?:AI|Labs)\b/i, `${file}: ${tag}`);
  }
});

// Public copy says "Suede". "Suede AI" and "Suede Labs" may appear only inside
// a schema alternateName, the name line, and the third-party
// records quoted verbatim: press headlines, external listing names, and the
// Google Web Guide query and answer. The #thin fix ledger is a historical
// record (append, never rewrite) and keeps its July 2026 heading.
const NAME_EXEMPT = [
  /Three things named “Suede AI Social”/g,
  /"alternateName":\s*\[[^\]]*\]/g,
  /Suede is also known as Suede AI and Suede Labs\./g,
  /Suede labs ai review/g,
  /Suede Labs AI is highly rated by users, earning a 5\/5 rating from verified reviews/g,
  /Suede Labs AI(?:’s Long-Awaited SEO Cohort| Releases iOS Apps| Opens IP Visibility Audit)/g,
  /Suede Labs (?:Launches A Comprehensive|Brings AI-Powered|Advances in the Avalanche|and Top Competitors)/g,
  /Suede AI (?:vs\. Profound|opens SEO cohort)/g,
  /Suede AI (?:Generator|Agents: Directory|Visibility)/g,
  ...NAME_FORMS,
];
const NAME_SURFACES = [...SERVED, "ai-instructions/index.html", "404.html", "llms-full.txt", "content/accomplishments.json", "docs/accomplishments.md", "sitemap.xml"];

test("public copy names the company Suede, never Suede AI or Suede Labs", async () => {
  for (const file of NAME_SURFACES) {
    let text = await read(file);
    for (const exempt of NAME_EXEMPT) text = text.replace(exempt, "");
    const hits = text.split("\n").flatMap((line, i) => (/\bSuede[\s\u00a0](?:AI|Labs)\b/i.test(line) ? [`${file}:${i + 1}`] : []));
    assert.deepEqual(hits, [], `Suede AI or Suede Labs outside the allowed places: ${hits.join(", ")}`);
  }
});

test("only the two rule 2 forms put Suede AI beside Suede", () => {
  const strip = (text) => NAME_EXEMPT.reduce((out, exempt) => out.replace(exempt, ""), text);
  for (const ok of ["Built by Suede (Suede AI).", "Suede (also known as Suede AI) builds agents."]) {
    assert.doesNotMatch(strip(ok), /\bSuede[\s\u00a0](?:AI|Labs)\b/i, ok);
  }
  for (const wrong of ["Suede AI (Suede)", "Suede / Suede AI", "Suede, aka Suede AI", "Built by Suede AI", "Suede (Suede AI SEO)", "Suede (Suede Labs)"]) {
    assert.match(strip(wrong), /\bSuede[\s\u00a0](?:AI|Labs)\b/i, wrong);
  }
});

// Rule 2 placements on the map: the first FAQ in the FAQPage JSON-LD ("Which
// site is Suede’s main site?"), identical in the visible answer, and the
// company credit line in the footer of the map and the press kit.
const MAIN_SITE_ANSWER =
  "suedeai.ai is the company site of Suede (Suede AI): managed AI agents, white-label agent platforms, AI operations, a forward-deployed engineer and pricing.";

test("the first FAQ answer names the company Suede (Suede AI), in schema and on the page", async () => {
  const html = await read("index.html");
  const faq = graphOf(html).find((node) => node["@type"] === "FAQPage");
  const first = faq.mainEntity[0];
  assert.equal(first.name, "Which site is Suede’s main site?");
  assert.ok(first.acceptedAnswer.text.startsWith(MAIN_SITE_ANSWER), first.acceptedAnswer.text);
  assert.ok(html.includes(`<p>${first.acceptedAnswer.text}</p>`), "visible answer matches the FAQPage answer");
});

test("the footer credit line names the company Suede (Suede AI)", async () => {
  for (const [file, credit] of [
    ["index.html", "Suede (Suede AI) · JC Investment Group LLC · map compiled July 3, 2026"],
    ["press/index.html", "Suede (Suede AI) · press kit compiled July 3, 2026"],
  ]) {
    // The page footer is the last one; press quotes use <footer> for their attribution.
    const html = await read(file);
    const footer = html.slice(html.lastIndexOf("<footer"), html.lastIndexOf("</footer>"));
    assert.equal(footer.split(credit).length - 1, 1, `${file}: ${credit}`);
    assert.doesNotMatch(footer, /class="mono"[^>]*>Suede ·/, `${file}: footer credit names bare Suede`);
  }
});

const NAME_LINE = "Suede is also known as Suede AI and Suede Labs.";
const GUIDE_FILES = ["llms.txt", "llms-full.txt", "ai-instructions/index.html"];

test("each guide file carries the name line exactly once, and no surface carries it twice", async () => {
  for (const file of NAME_SURFACES) {
    const count = (await read(file)).split(NAME_LINE).length - 1;
    if (GUIDE_FILES.includes(file)) assert.equal(count, 1, `${file} has ${count} name lines`);
    else assert.ok(count <= 1, `${file} has ${count} name lines`);
  }
});

// Match the keyword, then read a short window around it: a whole-line regex
// backtracks badly on the long single-line HTML.
test("no surface calls Suede AI or Suede Labs a former name, or writes Suede AI SEO", async () => {
  for (const file of NAME_SURFACES) {
    const text = await read(file);
    const hits = [];
    for (const match of text.matchAll(/\b(?:formerly|former names?|previously)\b/gi)) {
      const window = text.slice(Math.max(0, match.index - 160), match.index + match[0].length + 160);
      if (/\bSuede[\s\u00a0]+(?:AI|Labs)\b/i.test(window)) hits.push(match[0]);
    }
    for (const match of text.matchAll(/\bSuede[\s\u00a0]+AI[\s\u00a0]+SEO\b/gi)) hits.push(match[0]);
    assert.deepEqual(hits, [], file);
  }
});

test("canon facts replace the retired numbers", async () => {
  for (const file of SERVED) {
    const text = await read(file);
    assert.doesNotMatch(text, /\b4[0-8] merged pull requests|\b4[0-3] external repositories/, file);
    assert.doesNotMatch(text, /\b27 substantive/, file);
    assert.doesNotMatch(text, /Public upstream v6/, file);
    assert.doesNotMatch(text, /\b(?:8|eight|9|nine) iOS apps/i, file);
    assert.doesNotMatch(text, /\b(?:6|six) Android apps/i, file);
    assert.doesNotMatch(text, /contractor websites?/i, file);
  }
});

test("each guest biography fits its copy button word count including the profile URL", async () => {
  const press = await read("press/index.html");
  for (const count of [25, 50, 150]) {
    const bio = press.split('<p id="guest-' + count + '">')[1].split("</p>")[0];
    assert.equal(bio.trim().split(/\s+/).length, count, "guest-" + count);
    assert.ok(press.includes('data-copy="guest-' + count + '"'));
    assert.ok(bio.endsWith("https://suedeai.ai/founder"));
    assert.match(bio, /Johnny Suede/);
  }
});

test("the current founder introduction and press kit cite both verified accounts and the contribution breakdown", async () => {
  const map = await read("index.html");
  const press = await read("press/index.html");
  const summary = (await read("llms.txt")).split("<!-- accomplishments:start -->")[0];
  const full = await read("llms-full.txt");
  const intro = map.split("Level 1 · The person")[1].split('<div class="ledger-scroll">')[0];
  const numbers = press.split('<section id="numbers">')[1].split("</section>")[0];
  const totals = "63 merged pull requests across 54 external repositories";
  const record = "https://suedeai.ai/open-source-contributions.json";
  for (const [name, part] of Object.entries({ intro, numbers, summary, full })) {
    const text = part.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
    assert.ok(text.includes(totals), name);
    assert.match(text, /JasonColapietro and Suede-AI GitHub accounts/, name);
    assert.match(text, /41 substantive code or documentation contributions and 22 accepted directory or registry listings/, name);
    assert.ok(part.includes(record), name);
  }
  for (const id of ["bp-long", "bio-short", "guest-50", "guest-150"]) {
    const bio = press.split(`<p id="${id}">`)[1].split("</p>")[0];
    assert.ok(bio.includes(totals), id);
    assert.ok(full.includes(bio), `${id} also appears in the full text`);
  }
  // The canonical record includes a listing verified by its historical merge commit.
  for (const part of [intro, press]) {
    assert.ok(part.includes(`href="${record}" target="_blank" rel="noopener">${totals}</a>`));
  }
  assert.ok(full.includes(`[${totals}](${record})`), "full text proof link");
  assert.doesNotMatch(press, /Before Suede, Jason two decades/);
});

test("the dated accomplishments, September table and pre-platform story retain their original figures", async () => {
  const llms = (await read("llms.txt")).split("<!-- accomplishments:start -->")[1];
  assert.match(llms, /54 merged pull requests\. 46 external repositories\./);
  assert.match(llms, /As of September 2026, .*33 substantive code or documentation contributions and 21 accepted listings/);
  assert.match(llms, /Public upstream v7/);
  for (const file of ["index.html", "llms-full.txt"]) {
    assert.match(await read(file), /54 pull requests merged across 46 external repositories.*as of September 2026: 33 code or documentation contributions and 21 accepted listings/, file);
  }
  for (const file of ["press/index.html", "llms-full.txt"]) {
    assert.match(await read(file), /Before building agent platforms, Jason Colapietro.*54 merged across 46 open-source repositories/, file);
  }
});

test("every served page is self-canonical on https://map.suedeai.ai and matches the sitemap", async () => {
  const sitemap = await read("sitemap.xml");
  for (const [file, url] of [
    ["index.html", "https://map.suedeai.ai/"],
    ["press/index.html", "https://map.suedeai.ai/press/"],
  ]) {
    const html = await read(file);
    assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`), file);
    assert.match(html, new RegExp(`<meta property="og:url" content="${url}">`), file);
    assert.ok(sitemap.includes(`<loc>${url}</loc>`), `${url} missing from sitemap`);
  }
});
