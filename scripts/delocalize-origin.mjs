// Rewrite every origin-hosted URL in the clone to a root-relative local path.
// Targets URL forms only (scheme or protocol-relative) — never email addresses or visible text.
import fs from 'fs';
import path from 'path';

const ROOT = 'C:/Users/PC/.openclaw/workspace/projects/groutingservices-clone';
const OUT = ROOT + '/public';

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(d, e.name);
  return e.isDirectory() ? walk(p) : [p];
});

const files = walk(OUT).filter((f) => /\.(html|css|js|json|xml|txt)$/i.test(f));
const patterns = [
  [/https:\/\/www\.groutingservices\.co\.nz\//g, '/'],
  [/https:\/\/groutingservices\.co\.nz\//g, '/'],
  [/http:\/\/www\.groutingservices\.co\.nz\//g, '/'],
  [/http:\/\/groutingservices\.co\.nz\//g, '/'],
  [/\/\/www\.groutingservices\.co\.nz\//g, '/'],
  [/\/\/groutingservices\.co\.nz\//g, '/'],
];
const bare = [
  [/https:\/\/www\.groutingservices\.co\.nz(?=["'\s>),;])/g, ''],
  [/https:\/\/groutingservices\.co\.nz(?=["'\s>),;])/g, ''],
  [/http:\/\/www\.groutingservices\.co\.nz(?=["'\s>),;])/g, ''],
  [/\/\/www\.groutingservices\.co\.nz(?=["'\s>),;])/g, ''],
  [/\/\/groutingservices\.co\.nz(?=["'\s>),;])/g, ''],
];

let touched = 0; let replacements = 0; const perFile = [];
for (const f of files) {
  let t = fs.readFileSync(f, 'utf8');
  const before = t;
  let n = 0;
  for (const [re, to] of [...patterns, ...bare]) {
    t = t.replace(re, () => { n++; return to; });
  }
  // repair any emptied attributes left by the bare-host pass
  t = t.replace(/href=(["'])\1/g, 'href="/"').replace(/("url"\s*:\s*)"(?!\/)/g, '$1"/');
  if (t !== before) {
    fs.writeFileSync(f, t);
    touched++; replacements += n;
    if (perFile.length < 10) perFile.push(`${path.relative(OUT, f)} (${n})`);
  }
}
console.log(`files rewritten: ${touched} | replacements: ${replacements}`);
console.log('sample:', perFile.join(', '));

// re-scan for any remaining URL-form origin refs
let left = 0; const remain = [];
for (const f of walk(OUT).filter((x) => /\.(html|css|js|json|xml|txt)$/i.test(x))) {
  const t = fs.readFileSync(f, 'utf8');
  const m = t.match(/(?:https?:)?\/\/(?:www\.)?groutingservices\.co\.nz\//g);
  if (m) { left += m.length; if (remain.length < 5) remain.push(`${path.relative(OUT, f)} (${m.length})`); }
}
console.log(`remaining origin URL refs: ${left}`, remain.join(', '));
