// Finds mistakes in the site before it is published.   node scripts/check.mjs [--live]
//   - every file and section a page points at exists, and nothing is loaded from another site,
//   - titles, descriptions, addresses, structured data and site maps agree with each other,
//   - old addresses lead to a live app, and no folder here hides an app's own site,
//   - no script or style is written inside a page (the security policy would block it), nothing private slipped in.
// --live also asks the published site and every link on it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
const BASE = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).homepage;
const errors = [];
let checks = 0;
const ok = (cond, msg) => { checks += 1; if (!cond) errors.push(msg); };
const read = (f) => fs.readFileSync(path.join(SITE, f), 'utf8');
const files = fs.readdirSync(SITE, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(SITE, path.join(e.parentPath, e.name)).split(path.sep).join('/'));
const has = (f) => files.includes(f);
const unesc = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const home = read('index.html');
const GAME = 'mumbai-open-world-driving-game'; // has its own site and its own section, and is not one of the apps
const cards = [...home.matchAll(/<a class="btn primary" href="\/([a-z-]+)\//g)].map((m) => m[1]).filter((r) => r !== GAME);
// Google Search Console's proof of ownership ends in .html but is one line of text, not a page.
const proofs = files.filter((f) => /^google[0-9a-f]+\.html$/.test(f));
const pages = files.filter((f) => f.endsWith('.html') && !proofs.includes(f));
const old = pages.filter((f) => f.includes('/'));

// ---- pages
ok(cards.length === 7, `the home page shows ${cards.length} apps`);
const outside = new Set();
for (const f of pages) {
  const html = read(f);
  ok(/<html lang="en"/.test(html) && /<h1[\s>]/.test(html), `${f}: needs a language and a main heading`);
  ok(/http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self';/.test(html), `${f}: needs the security policy`);
  ok(!/<style|\sstyle="|\son[a-z]+="/.test(html), `${f}: a style or script is written inside the page`);
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>/g)) ok(m[1].includes('application/ld+json'), `${f}: a script is written inside the page`);
  for (const m of html.matchAll(/<img\b[^>]*>/g)) ok(/\balt="/.test(m[0]) && /\bwidth="\d+" height="\d+"/.test(m[0]), `${f}: a picture needs alt text and a size: ${m[0].slice(0, 80)}`);
  const refs = [...html.matchAll(/\b(?:src|href)="([^"]+)"/g)].map((m) => unesc(m[1]));
  for (const m of html.matchAll(/\bsrcset="([^"]+)"/g)) refs.push(...m[1].split(',').map((p) => p.trim().split(/\s+/)[0]));
  for (const ref of refs) {
    if (/^https:/.test(ref)) { outside.add(ref); continue; }
    if (ref.startsWith('#')) { ok(html.includes(`id="${ref.slice(1)}"`), `${f}: no section ${ref}`); continue; }
    ok(ref.startsWith('/'), `${f}: "${ref}" should start with / (this page can be shown at any address)`);
    const to = ref.slice(1).split(/[?#]/)[0];
    if ([GAME, ...cards].includes(to.split('/')[0])) outside.add(BASE + ref.slice(1));
    else ok(has(to || 'index.html') || has(`${to}index.html`), `${f}: "${ref}" does not exist`);
  }
  for (const m of html.matchAll(/<(?:script|link|img|source|video)\b[^>]*\b(?:src|href)="(https?:[^"]+)"/g)) ok(m[0].includes('rel="canonical"'), `${f}: loads ${m[1]} from another site`);
}
for (const f of files.filter((x) => /\.(js|css)$/.test(x))) {
  const text = read(f);
  for (const m of text.matchAll(/(?:from\s+|import\(\s*)['"]\.\/([^'"]+)['"]|url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
    const ref = m[1] || m[2];
    if (!/^(data:|#|%23)/.test(ref)) ok(has(path.posix.join(path.posix.dirname(f), ref)), `${f}: "${ref}" does not exist`);
  }
}

// ---- what search engines read
const get = (re) => unesc(re.exec(home)?.[1] || '');
const title = get(/<title>([^<]*)</);
const desc = get(/<meta name="description" content="([^"]*)"/);
ok(title.length >= 30 && title.length <= 65, `the title has ${title.length} characters`);
ok(desc.length >= 110 && desc.length <= 160, `the description has ${desc.length} characters`);
ok(get(/<link rel="canonical" href="([^"]*)"/) === BASE && get(/property="og:url" content="([^"]*)"/) === BASE, 'the home page needs its own address');
ok(has(get(/property="og:image" content="([^"]*)"/).slice(BASE.length)), 'the share picture does not exist');
const seen = unesc(home.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ');
const graph = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(home)[1])['@graph'];
const kind = (t) => graph.find((g) => g['@type'] === t);
ok(kind('WebSite') && kind('Person') && kind('FAQPage'), 'structured data is incomplete');
const items = kind('CollectionPage')?.mainEntity.itemListElement.map((i) => i.item.url) || [];
ok(items.length === cards.length && cards.every((c) => items.includes(`${BASE}${c}/`)), 'structured data and the cards list different apps');
for (const q of kind('FAQPage')?.mainEntity || []) ok(seen.includes(q.name) && seen.includes(q.acceptedAnswer.text), `the question "${q.name}" is not on the page as written`);
const maps = [...read('sitemap.xml').matchAll(/<loc>([^<]+)/g)].map((m) => m[1]);
for (const c of cards) ok(maps.includes(`${BASE}${c}/sitemap.xml`), `sitemap.xml leaves out ${c}`);
ok(home.includes(`href="/${GAME}/"`) && read('pages.xml').includes(`<loc>${BASE}${GAME}/</loc>`), 'the game is missing on the page or in pages.xml');
ok(maps.includes(`${BASE}pages.xml`) && read('pages.xml').includes(`<loc>${BASE}</loc>`), 'sitemap.xml leaves out the home page');
ok(read('robots.txt').includes(`Sitemap: ${BASE}sitemap.xml`) && !/Disallow: \S/.test(read('robots.txt')), 'robots.txt should allow everything and name the site map');
ok(/name="robots" content="noindex"/.test(read('404.html')), '404.html should stay out of search results');
ok(proofs.length > 0 && proofs.every((f) => read(f) === `google-site-verification: ${f}`), 'the file that proves ownership to Google Search Console is missing or changed');

// ---- old addresses
ok(old.length >= 6, 'old addresses are missing');
for (const f of old) {
  const html = read(f);
  const to = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1] || '';
  ok(cards.includes(to.slice(BASE.length).split('/')[0]), `${f}: leads to ${to}, which is no app`);
  ok(html.includes(`content="0; url=${to}"`) && html.includes('/forward.js') && html.includes(`href="${to}">Continue`), `${f}: does not forward`);
  ok(has(`${f.split('/')[0]}/sw.js`), `${f}: the old offline copy would stay`);
}
for (const c of cards) ok(!files.some((f) => f.startsWith(`${c}/`)), `the folder ${c} clashes with the app's own site`);

// ---- nothing private
for (const f of files.filter((x) => /\.(js|css|html|txt|xml)$/.test(x))) ok(!/[A-Za-z]:[\\/]+Users[\\/]|\/(?:Users|home)\/[a-z0-9._-]{3,}\/|[\w.+-]+@(?:gmail|outlook|hotmail|yahoo|icloud|proton)\.[a-z]+/i.test(read(f)), `${f}: holds a private path or address`);

// ---- the published site
if (process.argv.includes('--live')) {
  const ask = async (url, opts) => {
    for (let i = 0; ; i += 1) {
      const res = await fetch(url, opts).catch((e) => ({ ok: false, status: e.message }));
      if (res.ok || res.status === 404 || i === 2) return res;
      await new Promise((r) => setTimeout(r, 4000));
    }
  };
  const live = await ask(BASE);
  ok(live.ok && (await live.text()).includes(`<title>${/<title>([^<]*)</.exec(home)[1]}</title>`), `${BASE} answered ${live.status} or shows something else`);
  const links = [...new Set([...outside, ...maps, ...old.map((f) => BASE + f.replace(/index\.html$/, '')), `${BASE}robots.txt`, `${BASE}media/share.jpg`, ...proofs.map((f) => BASE + f)].map((u) => u.split('#')[0]))].filter((u) => !u.includes('/issues/new'));
  const queue = [...links];
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (queue.length) { const u = queue.shift(); const r = await ask(u, { method: 'HEAD' }); ok(r.ok, `${u} answered ${r.status}`); }
  }));
  const none = await ask(`${BASE}no-such-page`);
  ok(none.status === 404 && (await none.text()).includes('There is no page at this address'), 'the "not found" page is not ours');
}

if (errors.length) {
  console.error(`${errors.length} problems (${checks} checks)`);
  for (const e of [...new Set(errors)]) console.error(`  x ${e}`);
  process.exit(1);
}
console.log(`Site check passed: ${checks} checks`);
