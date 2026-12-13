import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const map = read('index.html');
const press = read('press/index.html');
const audit = 'https://suedeai.agency/audit';

test('the citation guide preserves both entity IDs and lets them wrap on phones', () => {
  const guide = read('ai-instructions/index.html');
  for (const id of ['https://suedeai.ai/#organization', 'https://suedeai.ai/founder#person']) {
    assert.ok(guide.includes('<code>' + id + '</code>'));
  }
  const css = guide.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? '';
  assert.match(css, /\bcode\s*\{[^}]*overflow-wrap:\s*anywhere\b/);
});
const receptionist = 'https://suedeai.app/ai-receptionist';

test('the map, router and crawler guides point to the live receptionist and audit', () => {
  for (const file of ['index.html', 'llms.txt', 'llms-full.txt']) {
    const text = read(file);
    for (const destination of [audit, receptionist]) assert.ok(text.includes(destination), file + ' needs ' + destination);
    assert.ok(!/receptionist\.suedeai\.app|optimize\.suedeai\.ai/.test(text), file);
  }
  const router = map.split('<section class="sect" id="router">')[1].split('</section>')[0];
  for (const destination of [audit, receptionist]) {
    assert.ok(map.includes('<a class="site" href="' + destination + '"'), destination);
    assert.ok(router.includes('href="' + destination + '"'), destination);
  }
});

test('the Map stays visible before scripts run and long product sections do not wait for a scroll threshold', () => {
  assert.doesNotMatch(map, /\.rv\s*\{[^}]*opacity:\s*0/);
  assert.ok(map.includes('.rv.reveal-pending:not(:focus-within)'));
  assert.match(map, /if \(box\.height >= window\.innerHeight \|\| box\.top < window\.innerHeight\) return;/);
  assert.match(map, /threshold: 0 \}/);
  assert.ok(map.indexOf('io.observe(el)') < map.indexOf("el.classList.add('reveal-pending')"));
  assert.ok(map.includes("e.target.classList.remove('reveal-pending')"));
});

test('all 24 Studio product links follow the feature groups, including the receptionist on the main site', () => {
  const products = map.split('<h3>Suede Agent Studio products, one site for each job</h3>')[1].split('<div class="shelf">')[0];
  const names = [
    'prospects', 'reviews', 'geo', 'website-agent', 'seo', 'marketing',
    'receptionist', 'inbox', 'booking', 'automations',
    'crm', 'proposals', 'payments', 'store', 'white-label', 'courses',
    'email', 'social', 'planner', 'affiliates', 'sites', 'reports', 'workflows', 'companies',
  ];
  const expected = names.map(name => name === 'receptionist' ? receptionist : 'https://' + name + '.suedeai.app/');
  assert.deepEqual([...products.matchAll(/<a class="site" href="([^"]+)"/g)].map(m => m[1]), expected);
  assert.ok(products.includes('24 products'));
});

test('previously disconnected services, Sing and x402 have a card and a direct wayfinding link', () => {
  const router = map.split('<section class="sect" id="router">')[1].split('</section>')[0];
  const full = read('llms-full.txt');
  for (const host of ['mobile.suedeai.ai', 'sales.suedeai.agency', 'strength.suedeai.app', 'sing.suedeai.ai', 'x402.suedeai.ai']) {
    const url = 'https://' + host + '/';
    assert.ok(map.includes('<a class="site" href="' + url + '"'), host);
    assert.ok(router.includes('href="' + url + '"'), host);
    assert.ok(read('llms.txt').includes('](' + url + ')'), host);
    assert.equal(full.split('](' + url + ')').length - 1, 2, host);
  }
});

test('current product labels agree with the public destinations and retain the App Store list', () => {
  assert.equal(map.split('<a class="site" href="https://app.suedeai.ai/create"').length - 1, 1);
  assert.equal(map.split('<a class="site" href="https://apps.apple.com/').length - 1, 12);
  for (const file of ['index.html', 'llms-full.txt']) {
    const text = read(file);
    assert.ok(text.includes('Suede Performance Engine') && text.includes('https://perform.suedeai.ai/'), file);
    assert.ok(text.includes('https://suedeai.ai/seo/ai-citation-check'), file);
    assert.doesNotMatch(text, /[>\[]acp\.suedeai\.ai|→ scan\.suedeai\.ai|guided tour of Suede’s musician tools/i, file);
  }
});

test('the directory links directly to music tools and public records after the old services retired', () => {
  const music = 'https://suedeai.ai/music';
  const explore = 'https://registry.suedeai.ai/explore';
  for (const file of ['index.html', 'llms-full.txt']) {
    const text = read(file);
    assert.doesNotMatch(text, /(?:market|nft)\.suedeai\.ai|retained gear advice/i, file);
    assert.ok(text.includes(music) && text.includes(explore), file);
    assert.match(text, /retired/i);
  }
  const router = map.split('<section class="sect" id="router">')[1].split('</section>')[0];
  assert.ok(router.includes('href="' + music + '"'));
  for (const destination of [music, explore]) {
    assert.ok(map.includes('<a class="site" href="' + destination + '"'));
  }
});

test('Studio audits name the membership requirement and Signal describes crawler rules', () => {
  for (const file of ['index.html', 'llms-full.txt']) {
    const text = read(file);
    assert.ok(/SEO audit (?:is )?free to all members/i.test(text), file);
    assert.ok(/robots\.txt/i.test(text), file);
    assert.ok(!/what ChatGPT, Claude, and Perplexity can read|answer every call/i.test(text), file);
  }
});

test('the press record and machine guide retain the operator and credential deep links', () => {
  for (const file of ['press/index.html', 'llms.txt']) {
    const text = read(file);
    assert.ok(text.includes('https://suedeai.ai/ai-operations#who-runs-it'), file);
    assert.ok(text.includes('https://suedeai.ai/seo/evidence#training-credentials'), file);
    assert.ok(!text.includes('https://seo.suedeai.ai/'), file);
  }
});

test('the book cover links to the canonical book and the source edition remains available', () => {
  for (const page of [map, press]) {
    const books = page.split('id="accomplishment-books"')[1].split('</article>')[0];
    assert.ok(books.includes('href="https://suedeai.ai/seo/book"><img'));
    assert.equal((books.match(/the-screenshot-cover\.jpg/g) || []).length, 1);
    assert.ok(books.includes('href="https://github.com/JasonColapietro/suede-geo-book"'));
  }
});

test('the press kit has one main landmark containing its heading and records', () => {
  assert.equal((press.match(/<main\b/g) || []).length, 1);
  const main = press.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main?.includes('<h1>'));
  assert.ok(main.includes('id="accomplishments"'));
  // Quote attributions use their own <footer> inside the article.
  assert.ok(!main.includes('aria-label="Site navigation"') && !main.includes('<footer class="end"'));
});

test('the map and press kit publish their actual sitemap dates in structured data', () => {
  const sitemap = read('sitemap.xml');
  for (const [path, html] of [['', map], ['press/', press]]) {
    const lastmod = sitemap.split('<loc>https://map.suedeai.ai/' + path + '</loc>')[1]?.match(/<lastmod>([^<]+)/)?.[1];
    assert.ok(lastmod);
    assert.equal(html.match(/"dateModified": "([^"]+)"/)?.[1], lastmod, path);
  }
});
