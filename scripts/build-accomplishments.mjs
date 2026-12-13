// Local snapshot: updates require editing content/accomplishments.json.
// Entry dates stay in the JSON as provenance; no surface publishes them.
import { readFileSync, writeFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
// Keep the source snapshot byte-identical. Resolve its relocated records for
// both the public pages and llms.txt, including the original evidence anchors.
const data = JSON.parse(read('content/accomplishments.json'), (key, value) => {
 if ((key !== 'url' && key !== 'source') || typeof value !== 'string') return value;
 if (value === 'https://seo.suedeai.ai/#operations') return 'https://suedeai.ai/ai-operations#who-runs-it';
 return value.replace(/^https:\/\/seo\.suedeai\.ai\/(?=evidence\b|book\b|assets\/credentials\/)/, 'https://suedeai.ai/seo/');
});
const targets = JSON.parse(read('content/accomplishments-targets.json'));
// A bare origin (https://host) is the same page as https://host/; emit the
// canonical trailing-slash form so crawlers do not see two URLs for one page.
const canonicalUrl = url => /^https?:\/\/[^/?#]+$/.test(url) ? url + '/' : url;
const esc = value => value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const start = '<!-- accomplishments:start -->';
const end = '<!-- accomplishments:end -->';

const partners = `<ul class="accomplishments-partners">${data.visuals.partners.map(p => `<li><a class="accomplishments-partner" href="${esc(p.url)}"><img src="${esc(p.image)}" alt="${esc(p.name)} logo" width="42" height="42" loading="lazy"><span><strong>${esc(p.name)}</strong><span>${esc(p.label)}</span></span></a></li>`).join('')}</ul>`;
const gallery = `<div class="accomplishments-gallery">${data.visuals.screenshots.map(s => `<figure class="accomplishments-capture"><a href="${esc(s.image)}" aria-label="Open full-size image: ${esc(s.title)}"><img src="${esc(s.image)}" alt="${esc(s.alt)}" width="${s.width}" height="${s.height}" loading="lazy"></a><figcaption><strong>${esc(s.title)}</strong><p>${esc(s.caption)}</p><span class="accomplishments-capture-links"><a href="${esc(s.url)}">${esc(s.linkLabel)}</a><a href="https://suedeai.ai/seo/evidence#directory">View the archive</a></span></figcaption></figure>`).join('')}</div>`;
const bookCover = (record, link) => {
 if (record.id !== 'books') return '';
 const slugs = {'B0HHTMJWB4':'claude-code-bible','B0HHTF3LG1':'codex-in-production','B0GMB2VLXQ':'proof-as-infrastructure','B0GRG8LGQQ':'stake-your-claim','B0GD5FX6N6':'human-authenticity-layer'};
 let slug = Object.entries(slugs).find(([key]) => link.url.includes(key))?.[1];
 if (link.url.replace(/\/$/, '') === 'https://suedeai.ai/seo/book') slug = 'the-screenshot';
 if (['https://guitar.solutions','https://strumly.suedeai.ai/book'].includes(link.url.replace(/\/$/, ''))) slug = 'the-signal-chain';
 if (!slug) return '';
 return `<img src="https://suedeai.ai/books/${slug}-cover.${slug === 'the-signal-chain' ? 'webp' : 'jpg'}" alt="Cover of ${esc(link.label)}" width="80" height="128" loading="lazy" style="display:block;object-fit:contain;max-width:100%;margin-bottom:0.75rem">`;
};

for (const target of targets) {
 // The map homepage leads with the founder's record (identity spec v2, 2026-10-19):
 // engineering, books, apps, program memberships, then coverage. Order follows the JSON.
 const records = target.compact ? data.records.filter(r => ['training-credentials','open-source','books','android-chrome','claude-startups','partner-advantage','coverage','clutch-ai-consultants'].includes(r.id)) : data.records;
 const cards = records.map(r => `<article class="accomplishment" id="accomplishment-${esc(r.id)}"><p class="accomplishment-meta">${esc(r.category)}</p><h3>${esc(r.title)}</h3><p>${esc(r.body)}</p><ul class="accomplishment-links">${r.links.map(l => l.image ? `<li><span>${esc(l.label)}</span><img src="${esc(l.image)}" alt="${esc(l.alt || l.label + ' article screenshot with MSN masthead')}" width="${l.width || 1400}" height="${l.height || 1157}" loading="lazy" style="display:block;width:100%;max-width:700px;height:auto;margin-top:12px;border-radius:8px"></li>` : `<li><a href="${esc(canonicalUrl(l.url))}">${bookCover(r,l)}${esc(l.label)}</a></li>`).join('')}</ul></article>`).join('\n');
 const content = `${start}\n<section id="accomplishments" class="accomplishments ${esc(target.className)}" aria-labelledby="accomplishments-title"><p class="accomplishments-kicker">Jason Colapietro / Suede</p><h2 id="accomplishments-title">${esc(target.compact ? 'A record built in public.' : data.title)}</h2><p class="accomplishments-intro">${esc(data.intro)}</p><div class="accomplishments-visuals"><h3>${target.compact ? 'Partnerships &amp; programs' : 'Directory listings &amp; partnerships'}</h3>${partners}${target.compact ? '' : gallery}</div><div class="accomplishments-list">${cards}</div>${target.compact ? `<p class="accomplishments-more"><a href="${esc(target.fullUrl)}">Explore all accomplishments and source records</a></p>` : `<p class="accomplishments-more"><a href="${esc(data.source)}">Explore the original evidence archive on Suede SEO</a></p>`}</section>\n${end}`;
 const original = read(target.file);
 if (!original.includes(start) || !original.includes(end)) throw new Error(`Missing record markers in ${target.file}`);
 const updated = original.slice(0,original.indexOf(start)) + content + original.slice(original.indexOf(end)+end.length);
 if (process.argv.includes('--check')) { if (original !== updated) throw new Error(`Regenerate ${target.file}`); }
 else writeFileSync(new URL('../'+target.file,import.meta.url),updated);
}

const feedPath = 'llms.txt';
const feed = read(feedPath);
const text = '\n## Accomplishments\n\n'+data.records.map(r => r.title+'\n'+r.body+'\n'+r.links.map(l => l.label+(l.image ? ' (article screenshot shown on this site)' : ': '+l.url)).join('\n')).join('\n\n')+'\n';
if (!feed.includes(start) || !feed.includes(end)) throw new Error(`Missing record markers in ${feedPath}`);
const updatedFeed = feed.slice(0,feed.indexOf(start)) + start + text + end + feed.slice(feed.indexOf(end)+end.length);
if (process.argv.includes('--check')) { if (feed !== updatedFeed) throw new Error(`Regenerate ${feedPath}`); }
else writeFileSync(new URL('../'+feedPath,import.meta.url),updatedFeed);

