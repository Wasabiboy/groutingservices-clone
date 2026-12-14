// Pixel-for-pixel mirror of groutingservices.co.nz (Silverstripe CMS).
// Stages: crawl routes -> fetch all pages -> harvest assets -> localise -> rewrite refs -> write.
import fs from 'fs';
import path from 'path';

const ORIGIN = 'https://www.groutingservices.co.nz';
const ROOT = 'C:/Users/PC/.openclaw/workspace/projects/groutingservices-clone';
const OUT = ROOT + '/public';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// third-party stylesheets worth localising (styling-critical)
const VENDOR = [
  { url: 'https://fast.fonts.net/cssapi/f2941f91-148d-42d8-bd53-189e2aeb1134.css', local: '/_vendor/fonts-net.css' },
  { url: 'https://maxcdn.bootstrapcdn.com/font-awesome/4.4.0/css/font-awesome.min.css', local: '/_vendor/font-awesome.min.css' },
  { url: 'https://ajax.googleapis.com/ajax/libs/jquery/1.11.1/jquery.min.js', local: '/_vendor/jquery.min.js' },
];

async function grab(u) {
  for (let a = 0; a < 3; a++) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': UA, Accept: '*/*' }, redirect: 'follow', signal: AbortSignal.timeout(45000) });
      if (r.status !== 200) return { status: r.status };
      return { status: 200, ct: r.headers.get('content-type') || '', buf: Buffer.from(await r.arrayBuffer()) };
    } catch (e) {
      if (a === 2) return { status: 0, err: String(e).slice(0, 80) };
      await sleep(700);
    }
  }
}

function norm(route) {
  let r = route.split('#')[0].split('?')[0];
  if (!r.startsWith('/')) return null;
  r = r.replace(/\/+$/, '');
  return r === '' ? '/' : r;
}

const fileForRoute = (route) => (route === '/' ? path.join(OUT, 'index.html') : path.join(OUT, route.replace(/^\//, ''), 'index.html'));
const fileForAsset = (p) => path.join(OUT, p.replace(/^\//, '').split('?')[0]);

// ---------- Stage 1: crawl routes ----------
const seen = new Set();
const queue = ['/'];
const pages = new Map();
console.log('crawling...');
while (queue.length && pages.size < 400) {
  const route = queue.shift();
  if (seen.has(route)) continue;
  seen.add(route);
  const res = await grab(ORIGIN + route);
  if (res.status !== 200 || !/text\/html/i.test(res.ct || '')) { console.log(`  skip ${route} -> ${res.status}`); continue; }
  const html = res.buf.toString('utf8');
  pages.set(route, html);
  for (const m of html.matchAll(/<a[^>]*href=["']([^"']+)["']/gi)) {
    let href = m[1];
    if (href.startsWith('http')) {
      if (!href.startsWith(ORIGIN) && !href.startsWith('https://groutingservices.co.nz')) continue;
      href = href.replace(/^https?:\/\/(www\.)?groutingservices\.co\.nz/, '');
    }
    if (!href.startsWith('/')) continue;
    if (/\.(pdf|jpg|jpeg|png|gif|zip|docx?|xlsx?|css|js)$/i.test(href)) continue;
    const r = norm(href);
    if (r && !seen.has(r)) queue.push(r);
  }
}
console.log(`routes mirrored: ${pages.size}`);

// ---------- Stage 3: harvest asset refs ----------
const ASSET_RE = /\.(css|js|mjs|png|jpe?g|webp|svg|gif|ico|woff2?|ttf|eot|otf|mp4|webm|mp3|pdf|json|xml|csv|zip|docx?|xlsx?)$/i;
const ASSET_DIRS = /^\/(?:_resources|assets|_vendor|cdn-cgi|themes|uploads|images|fonts)\//i;
const isAssetLike = (raw) => {
  const p = String(raw).split('#')[0].split('?')[0];
  if (!p) return false;
  return ASSET_RE.test(p) || ASSET_DIRS.test(p);
};
const assetRefs = new Set();
const harvest = (text) => {
  for (const m of text.matchAll(/(?:href|src|data-src|data-background|poster)=["']([^"']+)["']/gi)) if (isAssetLike(m[1])) assetRefs.add(m[1]);
  for (const m of text.matchAll(/srcset=["']([^"']+)["']/gi)) for (const part of m[1].split(',')) { const r = part.trim().split(/\s+/)[0]; if (isAssetLike(r)) assetRefs.add(r); }
  for (const m of text.matchAll(/url\((["']?)([^"')]+)\1\)/gi)) if (isAssetLike(m[2])) assetRefs.add(m[2]);
};
for (const html of pages.values()) harvest(html);
fs.rmSync(OUT, { recursive: true, force: true });

const assets = new Map(); // localPath -> originUrl
const addAsset = (raw, basePath) => {
  if (!raw || raw.startsWith('data:') || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('#')) return;
  let u = raw.trim();
  if (u.startsWith('//')) u = 'https:' + u;
  let abs;
  try { abs = new URL(u, ORIGIN + (basePath || '')).href; } catch { return; }
  const sameOrigin = abs.startsWith(ORIGIN + '/');
  const vendor = VENDOR.find((v) => abs.split('?')[0] === v.url.split('?')[0]);
  if (!sameOrigin && !vendor) return; // third-party non-critical: leave absolute
  const local = vendor ? vendor.local : norm(abs.slice(ORIGIN.length)) || '/';
  if (!local || local === '/') return;
  assets.set(local, abs);
};
for (const ref of assetRefs) addAsset(ref, '/');
for (const v of VENDOR) assets.set(v.local, v.url);

// ---------- Stage 4: download assets ----------
console.log(`assets to fetch: ${assets.size}`);
const downloaded = new Map();
const entries = [...assets.entries()];
let done = 0;
const CONC = 6;
async function worker() {
  while (entries.length) {
    const [local, url] = entries.shift();
    try {
      const res = await grab(url);
      done++;
      if (res.status !== 200) { console.log(`  MISS ${res.status} ${url}`); downloaded.set(local, null); continue; }
      const target = fileForAsset(local);
      if (fs.existsSync(target) && fs.statSync(target).isDirectory()) { console.log(`  SKIP(dir) ${local}`); downloaded.set(local, null); continue; }
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, res.buf);
      downloaded.set(local, res.buf);
      if (done % 50 === 0) console.log(`  ...${done}/${assets.size}`);
    } catch (e) {
      console.log(`  FAIL ${local}: ${String(e).slice(0, 90)}`);
      downloaded.set(local, null);
    }
  }
}
await Promise.all(Array.from({ length: CONC }, worker));
const okAssets = [...downloaded.entries()].filter(([, b]) => b).map(([l]) => l);
console.log(`assets saved: ${okAssets.length}/${assets.size}`);

// ---------- Stage 4b: rescue url() refs inside local CSS ----------
const cssFiles = okAssets.filter((p) => /\.css$/i.test(p));
let rescued = 0;
for (const cssPath of cssFiles) {
  const buf = downloaded.get(cssPath);
  if (!buf || !/text|css/i.test('')) { /* noop */ }
  const css = (downloaded.get(cssPath) || Buffer.from('')).toString('utf8');
  if (!/url\(/i.test(css)) continue;
  const baseDir = path.posix.dirname(cssPath);
  let out = css;
  for (const m of css.matchAll(/url\((["']?)([^"')]+)\1\)/gi)) {
    const raw = m[2];
    if (raw.startsWith('data:')) continue;
    let abs;
    try { abs = new URL(raw, (assets.get(cssPath) || ORIGIN + cssPath)).href; } catch { continue; }
    let local = null;
    if (abs.startsWith(ORIGIN + '/')) local = norm(abs.slice(ORIGIN.length));
    else if (/fonts\.net|fontawesome/i.test(abs)) {
      const tail = abs.split('/').pop().split('?')[0];
      local = '/_vendor/fonts/' + tail;
    } else continue;
    if (!local) continue;
    const target = fileForAsset(local);
    if (!fs.existsSync(target)) {
      const r = await grab(abs);
      if (r.status === 200) { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, r.buf); rescued++; }
      else { console.log(`  MISS(css) ${r.status} ${abs}`); continue; }
    }
    const rel = path.posix.relative(baseDir, local) || local;
    out = out.split(raw).join(rel.startsWith('.') ? rel : './' + rel);
  }
  fs.writeFileSync(fileForAsset(cssPath), out);
}
console.log(`css-rescued assets: ${rescued}`);

// ---------- Stage 5: rewrite refs in pages ----------
const localSet = new Set([...okAssets]);
for (const p of fs.existsSync(OUT) ? [] : []) { /* noop */ }
const replaceFor = (html) => {
  let out = html;
  for (const local of localSet) {
    const abs1 = ORIGIN + local;
    const abs2 = '//www.groutingservices.co.nz' + local;
    const abs3 = 'https://groutingservices.co.nz' + local;
    out = out.split(abs1).join(local).split(abs2).join(local).split(abs3).join(local);
  }
  for (const v of VENDOR) {
    const pr = v.url.replace(/^https?:/, '');
    const httpForm = 'http:' + v.url.replace(/^https?:/, '');
    out = out.split(v.url).join(v.local).split(httpForm).join(v.local).split(pr).join(v.local);
  }
  return out;
};

// ---------- write pages ----------
let written = 0;
for (const [route, html] of pages) {
  const file = fileForRoute(route);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, replaceFor(html));
  written++;
}
console.log(`pages written: ${written}`);

// ---------- report ----------
const totalBytes = okAssets.reduce((n, p) => n + (fs.statSync(fileForAsset(p)).size || 0), 0);
const missingList = [...downloaded.entries()].filter(([, b]) => !b).map(([l]) => l);
fs.writeFileSync(ROOT + '/_recon/mirror-report.json', JSON.stringify({
  routes: [...pages.keys()], routeCount: pages.size, assetCount: okAssets.length,
  assetBytes: totalBytes, missing: missingList, vendor: VENDOR.map((v) => ({ url: v.url, local: v.local })),
}, null, 2));
console.log(`report: ${ROOT}/_recon/mirror-report.json | assets ${okAssets.length} (${(totalBytes / 1048576).toFixed(1)} MB) | missing ${missingList.length}`);
