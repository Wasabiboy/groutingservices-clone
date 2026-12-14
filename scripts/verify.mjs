// Stage 7 verification for the groutingservices clone (local, file-based).
// Checks: every local asset ref resolves on disk + magic bytes; counts origin-absolute refs; lists third-party.
import fs from 'fs';
import path from 'path';

const ROOT = 'C:/Users/PC/.openclaw/workspace/projects/groutingservices-clone';
const OUT = ROOT + '/public';
const ORIGIN_HOSTS = ['https://www.groutingservices.co.nz', '//www.groutingservices.co.nz', 'https://groutingservices.co.nz'];

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(d, e.name);
  return e.isDirectory() ? walk(p) : [p];
});

const files = walk(OUT);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const existing = new Set(files.map((f) => '/' + path.relative(OUT, f).replace(/\\/g, '/')));

const magic = (buf, ext) => {
  const hex = buf.slice(0, 4).toString('hex').toUpperCase();
  if (/\.png$/i.test(ext)) return hex.startsWith('89504E47');
  if (/\.jpe?g$/i.test(ext)) return hex.startsWith('FFD8FF');
  if (/\.gif$/i.test(ext)) return hex.startsWith('474946');
  if (/\.webp$/i.test(ext)) return buf.slice(8, 12).toString('ascii') === 'WEBP';
  if (/\.woff2?$/i.test(ext)) return hex.startsWith('774F46') || hex.startsWith('774F4632');
  if (/\.(css|js)$/i.test(ext)) { const t = buf.slice(0, 200).toString('utf8').trim().toLowerCase(); return !t.startsWith('<!doctype') && !t.startsWith('<html'); }
  return true;
};

let refsChecked = 0, missingLocal = [], badMagic = [], originAssetRefs = [], originMetaRefs = new Map(), thirdParty = new Map();
const ASSET_RE = /\.(css|js|mjs|png|jpe?g|webp|svg|gif|ico|woff2?|ttf|eot|otf|mp4|webm|mp3|pdf|json|xml)$/i;
const ASSET_DIRS = /^\/(?:_resources|assets|_vendor|cdn-cgi)\//i;

for (const f of htmlFiles) {
  const html = fs.readFileSync(f, 'utf8');
  const refs = new Set();
  for (const m of html.matchAll(/(?:href|src|data-src|poster)=["']([^"']+)["']/gi)) refs.add(m[1]);
  for (const m of html.matchAll(/srcset=["']([^"']+)["']/gi)) for (const p of m[1].split(',')) refs.add(p.trim().split(/\s+/)[0]);
  for (const m of html.matchAll(/url\((["']?)([^"')]+)\1\)/gi)) refs.add(m[2]);
  for (const raw of refs) {
    if (!raw || raw.startsWith('data:') || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('#')) continue;
    refsChecked++;
    let u = raw;
    if (u.startsWith('//')) u = 'https:' + u;
    const isOrigin = ORIGIN_HOSTS.some((h) => raw.startsWith(h)) || u.startsWith('https://www.groutingservices.co.nz') || u.startsWith('https://groutingservices.co.nz');
    if (isOrigin) {
      const p = raw.replace(/^https?:\/\/(www\.)?groutingservices\.co\.nz/, '').replace(/^\/\//, '');
      if (ASSET_RE.test(p) || ASSET_DIRS.test(p)) originAssetRefs.push(path.relative(OUT, f) + ' -> ' + raw);
      else originMetaRefs.set(raw, (originMetaRefs.get(raw) || 0) + 1);
      continue;
    }
    if (raw.startsWith('/')) {
      const local = raw.split('?')[0].split('#')[0];
      const isAsset = ASSET_RE.test(local) || ASSET_DIRS.test(local);
      if (!existing.has(local)) {
        const asPage = existing.has((local.replace(/\/$/, '') || '') + '/index.html');
        if (isAsset || !asPage) missingLocal.push(path.relative(OUT, f) + ' -> ' + local);
        continue;
      }
      if (isAsset) {
        const buf = fs.readFileSync(OUT + local);
        if (!magic(buf, local)) badMagic.push(path.relative(OUT, f) + ' -> ' + local);
      }
      continue;
    }
    try { const host = new URL(u).host; thirdParty.set(host, (thirdParty.get(host) || 0) + 1); } catch {}
  }
}

const report = {
  pages: htmlFiles.length,
  files: files.length,
  refsChecked,
  originAssetRefs: originAssetRefs.length,
  originMetaRefs: [...originMetaRefs.entries()].map(([u, n]) => ({ url: u, count: n })),
  missingLocal: missingLocal.length,
  badMagic: badMagic.length,
  thirdParty: [...thirdParty.entries()].sort((a, b) => b[1] - a[1]).map(([h, n]) => ({ host: h, count: n })),
  samples: { originAssetRefs: originAssetRefs.slice(0, 8), missingLocal: missingLocal.slice(0, 8), badMagic: badMagic.slice(0, 8) },
};
fs.writeFileSync(ROOT + '/_recon/verify-report.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
