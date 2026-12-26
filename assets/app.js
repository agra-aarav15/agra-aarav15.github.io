(() => {
'use strict';

/* =====================================================================
   DATA — your words (content.js) + GitHub facts (data.js)
   ===================================================================== */
const CONFIG = {
  user: 'agra-aarav15',
  hide: ['.github'],
  showForks: false,
  revalidateSeconds: 60,
  autoRefreshMinutes: 5,
  newBadgeDays: 45
};
const C = window.PORTFOLIO_CONTENT || { person: {}, projects: [], hide: [] };
const DATA = window.PORTFOLIO_DATA || { repos: [], generatedAt: null };
const IMG = window.PORTFOLIO_IMAGES || {};
const PREVIEW = !!window.PORTFOLIO_PREVIEW;

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
const MOBILE = matchMedia('(max-width: 760px), (pointer: coarse), (hover: none) and (any-pointer: coarse)').matches || innerWidth <= 760;
const LOWPOWER = MOBILE || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const safe = u => /^https:\/\//i.test(u || '') ? u : '#';
const store = {
  get(k){ try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v){ try { localStorage.setItem(k, v); } catch {} }
};
const OS = (() => {
  const u = navigator.userAgent;
  if (/android/i.test(u)) return 'android';
  if (/iphone|ipad|ipod/i.test(u)) return 'ios';
  if (/windows/i.test(u)) return 'windows';
  if (/mac os/i.test(u)) return 'mac';
  if (/linux/i.test(u)) return 'linux';
  return 'other';
})();

let dotRGB = '255,255,255';
const readDot = () => { dotRGB = getComputedStyle(root).getPropertyValue('--dot').trim() || '255,255,255'; };

const ICON = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  star:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z"/></svg>',
  fork:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="6" cy="5" r="2.2"/><circle cx="18" cy="5" r="2.2"/><circle cx="12" cy="19" r="2.2"/><path d="M6 7.2v1.3c0 1.7 1.3 3 3 3h6c1.7 0 3-1.3 3-3V7.2M12 11.5v5.3"/></svg>',
  chev:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6.5 9.5 17 4 11.5"/></svg>',
  down:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  hash:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M9.5 4 7.5 20M16.5 4l-2 16M5.5 9h13.5M5 15h13.5"/></svg>',
  box:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z"/><path d="M4 8.5 12 13l8-4.5M12 13v7"/></svg>',
  mail:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6.5h16v11H4z"/><path d="m4 7.5 8 5.5 8-5.5"/></svg>',
  sun:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M19.2 12h2.2M12 19.2v2.2M2.6 12h2.2M5.4 5.4 7 7M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6"/></svg>',
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.6a9.5 9.5 0 0 1 0 12.8"/></svg>',
  refresh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/></svg>'
};

function ago(iso){
  if (!iso) return '';
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  for (const [sec, name] of [[31536000,'year'],[2592000,'month'],[86400,'day'],[3600,'hour'],[60,'minute']]){
    const v = Math.floor(s / sec);
    if (v >= 1) return `${v} ${name}${v > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}
function fmtBytes(n){
  if (n == null) return '';
  if (n >= 1073741824) return (n / 1073741824).toFixed(1) + ' GB';
  if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
  if (n >= 1024) return Math.round(n / 1024) + ' KB';
  return n + ' B';
}
function fmtDate(iso){
  if (!iso) return '';
  const d = new Date(iso); if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
}

/* =====================================================================
   MODEL — content.js projects + data.js repo facts
   ===================================================================== */
let repos = (DATA.repos || []).map(r => ({
  name: r.name,
  description: r.description,
  language: r.language,
  stars: r.stars || 0,
  forks: r.forks || 0,
  fork: !!r.fork,
  archived: !!r.archived,
  pushed_at: r.pushed_at,
  created_at: r.created_at,
  default_branch: r.default_branch || 'main',
  topics: r.topics || [],
  homepage: r.homepage || '',
  license: r.license || null,
  release: r.release || null,
  readme: r.readme
}));
let projects = [];

const idOf = p => p.repo || p.id;
const find = id => projects.find(p => String(idOf(p)).toLowerCase() === String(id).toLowerCase());
const pretty = n => String(n).replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

function firstParagraph(md) {
  const text = String(md || '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  const para = text.split(/\n\s*\n/).map(s => s.trim())
    .find(s => s.length > 40 && !/^(#|\||>|[-*+] |\d+\. )/.test(s));
  if (!para) return '';
  const clean = para.replace(/[*_`]/g, '').replace(/\s+/g, ' ');
  return clean.length > 240 ? clean.slice(0, 237).replace(/\s\S*$/, '') + '…' : clean;
}
function guessCategories(r) {
  const hay = [r.name, r.description, r.language, ...(r.topics || [])].join(' ').toLowerCase();
  const out = [];
  if (/\b(ai|llm|agent|gpt|gemini|ml)\b/.test(hay)) out.push('AI');
  if (/video|ffmpeg/.test(hay)) out.push('Video');
  if (/esp32|esp8266|firmware|arduino|hardware/.test(hay) || r.language === 'C' || r.language === 'C++') out.push('Hardware');
  if (/android|electron|desktop|windows|mobile|\bapp\b/.test(hay)) out.push('Apps');
  if (/\bweb|website|next\.?js|react|html/.test(hay) || r.homepage) out.push('Web');
  if (r.archived) out.push('Archive');
  return out.length ? out : ['Apps'];
}

function buildModel() {
  const byName = new Map(repos.map(r => [r.name.toLowerCase(), r]));
  const used = new Set((C.hide || []).map(h => String(h).toLowerCase()));
  const mine = [];
  for (const c of (C.projects || [])) {
    if (!c.repo) { mine.push({ ...c, data: null }); continue; }
    used.add(c.repo.toLowerCase());
    const data = byName.get(c.repo.toLowerCase()) || null;
    if (!data && repos.length) continue;                // renamed, deleted or made private
    mine.push({ ...c, data, status: c.status || (data && data.archived ? 'Archived' : null) });
  }
  const fresh = repos
    .filter(r => !used.has(r.name.toLowerCase()) && (CONFIG.showForks || !r.fork))
    .sort((a, b) => String(b.pushed_at).localeCompare(a.pushed_at))
    .map(r => {
      const intro = r.description || firstParagraph(r.readme) || 'A new project on GitHub.';
      const newDays = r.created_at ? (Date.now() - new Date(r.created_at).getTime()) / 864e5 : 999;
      return {
        repo: r.name, title: pretty(r.name), tagline: intro, summary: firstParagraph(r.readme) || intro,
        stack: r.language ? [r.language] : [], cats: guessCategories(r), points: [], data: r,
        status: r.archived ? 'Archived' : (newDays <= CONFIG.newBadgeDays ? 'New' : null)
      };
    });
  projects = [...fresh, ...mine];
}

/* ---------- downloads ---------- */
const NOT_A_DOWNLOAD = /\.(ya?ml|blockmap|sha256|png|jpe?g)$|sha256sums|checksums/i;
const BOARDS = {
  esp32:   { name: 'ESP32',    boot: '0x1000' },
  esp32s2: { name: 'ESP32-S2', boot: '0x1000' },
  esp32s3: { name: 'ESP32-S3', boot: '0x0' },
  esp32c3: { name: 'ESP32-C3', boot: '0x0' },
  esp32c5: { name: 'ESP32-C5', boot: '0x2000' },
  esp32c6: { name: 'ESP32-C6', boot: '0x0' }
};

function describeFile(p, a) {
  const n = String(a.name).toLowerCase();
  let info;
  const board = n.match(/(esp32[a-z0-9]*?)(-flash)?\.(zip|bin)$/);
  if (board) info = { label: board[2] ? 'Full flash package' : 'Over-the-air update file', os: 'board', board: board[1], rank: board[2] ? 1 : 2 };
  else if (n.endsWith('.apk')) info = { label: 'Android app', os: 'android', rank: 2 };
  else if (/setup.*\.exe$|\.msi$/.test(n)) info = { label: 'Windows installer', os: 'windows', rank: 1 };
  else if (n.endsWith('.exe')) info = { label: 'Windows portable', os: 'windows', rank: 3 };
  else if (n.endsWith('.appimage')) info = { label: 'Linux AppImage', os: 'linux', rank: 4 };
  else if (n.endsWith('.deb')) info = { label: 'Linux .deb package', os: 'linux', rank: 5 };
  else if (n.endsWith('.dmg')) info = { label: 'Mac app', os: 'mac', rank: 4 };
  else if (/win.*\.zip$/.test(n)) info = { label: 'Windows portable zip', os: 'windows', rank: 3 };
  else if (/android.*\.zip$/.test(n)) info = { label: 'Android package', os: 'android', rank: 4 };
  else if (n.endsWith('.zip')) info = { label: 'Zip package', os: 'any', rank: 6 };
  else info = { label: 'File', os: 'any', rank: 9 };
  const custom = p.assetLabels && p.assetLabels[a.name];
  return { ...a, ...info, label: custom || info.label, rank: custom && /companion|model|source/i.test(custom) ? 8 : info.rank };
}

function filesOf(p) {
  const seen = new Set();
  return [...((p.data && p.data.release && p.data.release.assets) || []), ...(p.extraAssets || [])]
    .filter(a => !NOT_A_DOWNLOAD.test(a.name) && !seen.has(a.name) && seen.add(a.name))
    .map(a => describeFile(p, a))
    .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
}

const sourceURL = p => p.data
  ? `https://github.com/${C.owner || CONFIG.user}/${encodeURIComponent(p.data.name)}/archive/refs/heads/${encodeURI(p.data.default_branch || 'main')}.zip`
  : null;

const size = n => !n ? '' : n >= 1048576 ? `${(n / 1048576).toFixed(n < 10485760 ? 1 : 0)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;

const dl = (url, name, bytes) =>
  `href="${esc(safe(url))}" data-dl="${esc(name)}" data-size="${size(bytes)}"${PREVIEW ? ' target="_blank" rel="noopener"' : ''}`;

/* The order of preference for a card's main button:
   an explicit content `action` first, then a real file, then source, then a live link. */
function primary(p) {
  if (p.action && p.action.kind === 'live' && p.action.href)
    return { kind: 'live', url: p.action.href, label: p.action.label || 'Open the site', note: p.action.note || '' };
  if (p.action && p.action.kind === 'link' && p.action.href)
    return { kind: 'link', url: p.action.href, label: p.action.label || 'Open', note: p.action.note || '' };
  const files = filesOf(p);
  if (p.flash && files.some(f => f.board)) return { kind: 'sheet', label: 'Get firmware' };
  const match = files.find(f => f.os === OS && f.rank < 8);
  const platform = { android: 'Android', windows: 'Windows', linux: 'Linux', mac: 'Mac' }[OS];
  if (match) return { kind: 'file', url: match.url, name: match.name, size: match.size, label: `Download for ${platform}` };
  if (files.length) {
    const f = files[0];
    return { kind: 'file', url: f.url, name: f.name, size: f.size, label: `Download ${f.label}` };
  }
  const src = sourceURL(p);
  if (src) return { kind: 'source', url: src, name: `${p.title} source code`, label: 'Download source' };
  if (p.live) return { kind: 'live', url: p.live.url, label: p.live.label };
  return { kind: 'none' };
}

/* Generate simple SVG covers for projects with no artwork. */
const ART_KIND = {
  store:'store', cfnkurties:'store', cfn:'store',
  radio:'signal', aerolink:'signal',
  video:'timeline', clipblitz:'timeline', mittimotion:'timeline',
  companion:'orbit', myraa:'orbit', unibot:'orbit',
  phone:'cloud', mitticloud:'cloud',
  mesh:'network', mittigrid:'network', unibots:'network',
  sales:'bars', leadpilot:'bars',
  hero:'radar', leadforge:'radar',
  portable:'network', portfolio:'radar', apexwheel:'signal', clipmax:'timeline'
};
function art(seed){
  const kind = ART_KIND[String(seed || '').toLowerCase()] || 'network';
  const st = o => `fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${o}"`;
  const fl = o => `fill="currentColor" fill-opacity="${o}"`;
  let m = '';
  if (kind === 'store'){
    m = `<rect x="46" y="34" width="328" height="232" rx="16" ${st('.26')}/>
      <line x1="46" y1="68" x2="374" y2="68" ${st('.2')}/>
      <circle cx="66" cy="51" r="4" ${fl('.4')}/><circle cx="82" cy="51" r="4" ${fl('.26')}/><circle cx="98" cy="51" r="4" ${fl('.18')}/>
      <rect x="66" y="88" width="130" height="86" rx="10" ${st('.3')}/>
      <path d="M66 132h130M96 174h70" ${st('.22')}/>
      <rect x="212" y="88" width="142" height="40" rx="10" ${st('.2')}/>
      <rect x="212" y="134" width="142" height="40" rx="10" ${st('.16')}/>
      <rect x="66" y="196" width="88" height="52" rx="9" ${st('.18')}/>
      <rect x="164" y="196" width="88" height="52" rx="9" ${st('.18')}/>
      <rect x="262" y="196" width="92" height="52" rx="9" ${st('.14')}/>
      <circle cx="332" cy="222" r="14" ${st('.3')}/>`;
  } else if (kind === 'signal'){
    m = `<path d="M210 236v-58" ${st('.3')}/>
      <path d="M196 190h28" ${st('.3')}/>
      <path d="M132 132c22-24 56-38 78-38s56 14 78 38" ${st('.22')}/>
      <path d="M156 158c14-16 34-26 54-26s40 10 54 26" ${st('.3')}/>
      <path d="M180 184c8-9 18-15 30-15s22 6 30 15" ${st('.38')}/>
      <circle cx="210" cy="196" r="5" ${fl('.6')}/>
      <rect x="120" y="212" width="180" height="42" rx="12" ${st('.24')}/>
      <path d="M144 233h18M182 233h18M220 233h18M258 233h18" ${st('.3')}/>
      <path d="M84 96c8-30 60-56 126-56s118 26 126 56" ${st('.12')}/>`;
  } else if (kind === 'timeline'){
    m = `<rect x="46" y="52" width="328" height="150" rx="14" ${st('.24')}/>
      <line x1="46" y1="84" x2="374" y2="84" ${st('.2')}/>
      <rect x="62" y="100" width="56" height="86" rx="8" ${st('.3')}/>
      <rect x="130" y="100" width="56" height="86" rx="8" ${st('.2')}/>
      <rect x="198" y="100" width="56" height="86" rx="8" ${st('.3')}/>
      <rect x="266" y="100" width="56" height="86" rx="8" ${st('.2')}/>
      <rect x="334" y="100" width="28" height="86" rx="8" ${st('.14')}/>
      <line x1="196" y1="90" x2="196" y2="178" ${st('.5')}/>
      <circle cx="196" cy="90" r="4" ${fl('.5')}/>
      <path d="M70 224v-20M104 224v-34M138 224v-24M172 224v-40M206 224v-28M240 224v-44M274 224v-22M308 224v-36M342 224v-26" ${st('.28')}/>`;
  } else if (kind === 'orbit'){
    m = `<circle cx="210" cy="150" r="74" ${st('.3')}/>
      <ellipse cx="210" cy="150" rx="118" ry="34" ${st('.2')} transform="rotate(-18 210 150)"/>
      <ellipse cx="210" cy="150" rx="118" ry="34" ${st('.12')} transform="rotate(24 210 150)"/>
      <circle cx="210" cy="150" r="6" ${fl('.55')}/>
      <circle cx="316" cy="122" r="4" ${fl('.4')}/>
      <circle cx="96" cy="186" r="3" ${fl('.3')}/>
      <path d="M148 96a74 74 0 0 1 62-18" ${st('.42')}/>
      <circle cx="210" cy="150" r="98" ${st('.08')}/>`;
  } else if (kind === 'cloud'){
    m = `<rect x="128" y="58" width="164" height="46" rx="10" ${st('.26')}/>
      <rect x="128" y="114" width="164" height="46" rx="10" ${st('.2')}/>
      <rect x="128" y="170" width="164" height="46" rx="10" ${st('.26')}/>
      <circle cx="150" cy="81" r="3" ${fl('.5')}/><circle cx="150" cy="137" r="3" ${fl('.35')}/><circle cx="150" cy="193" r="3" ${fl('.5')}/>
      <path d="M172 81h64M172 137h84M172 193h56" ${st('.18')}/>
      <path d="M210 58V34m-64 178v26" ${st('.2')}/>
      <circle cx="86" cy="240" r="4" ${fl('.26')}/><circle cx="210" cy="252" r="4" ${fl('.26')}/><circle cx="334" cy="240" r="4" ${fl('.26')}/>`;
  } else if (kind === 'network'){
    const nd = [[92,86],[210,58],[328,92],[64,168],[168,150],[252,154],[356,170],[120,240],[238,238],[318,246]];
    const ed = [[0,1],[1,2],[0,4],[1,4],[1,5],[2,5],[3,4],[4,5],[4,7],[5,8],[2,6],[5,6],[3,7],[6,9],[8,9],[7,8],[4,8],[5,7]];
    m = ed.map(([a, b]) => `<path d="M${nd[a][0]} ${nd[a][1]}L${nd[b][0]} ${nd[b][1]}" ${st('.14')}/>`).join('')
      + nd.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 3.4 : 5}" ${i % 4 ? st('.5') : fl('.5')}/>`).join('');
  } else if (kind === 'bars'){
    m = `<path d="M84 214v-44M120 214v-72M156 214v-56M192 214v-88M228 214v-64M264 214v-96M300 214v-52M336 214v-78" ${st('.3')}/>
      <rect x="64" y="52" width="150" height="44" rx="12" ${st('.34')}/>
      <path d="M92 74h84" ${st('.22')}/>
      <rect x="204" y="106" width="150" height="44" rx="12" ${st('.26')}/>
      <path d="M232 128h84" ${st('.18')}/>
      <path d="M214 158l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" ${fl('.4')}/>`;
  } else {
    m = `<circle cx="210" cy="150" r="52" ${st('.2')}/>
      <circle cx="210" cy="150" r="92" ${st('.16')}/>
      <circle cx="210" cy="150" r="132" ${st('.1')}/>
      <path d="M210 150 282 74a100 100 0 0 0-72-32z" ${fl('.06')}/>
      <line x1="210" y1="150" x2="310" y2="62" ${st('.4')}/>
      <circle cx="210" cy="150" r="3" ${fl('.5')}/>
      <circle cx="262" cy="108" r="4" ${fl('.38')}/><circle cx="160" cy="196" r="3" ${fl('.3')}/><circle cx="236" cy="212" r="3" ${fl('.24')}/>`;
  }
  return `<svg viewBox="0 0 420 300" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true">${m}</svg>`;
}
function paintArt(scope){
  (scope || document).querySelectorAll('.art[data-art]').forEach(el => {
    if (el.dataset.painted) return;
    el.dataset.painted = '1';
    el.innerHTML = art(el.dataset.art);
  });
}
function imageOf(p){
  if (p.image) return IMG[p.image] || `assets/img/${p.image}.webp`;
  const seed = idOf(p);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="#0d0d0d"/><circle cx="118" cy="26" r="52" fill="#fff" opacity=".07"/><text x="80" y="68" font-family="sans-serif" font-size="52" font-weight="800" text-anchor="middle" fill="#fff">${esc(String(p.title || '?')[0])}</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

/* =====================================================================
   RENDERING — featured cards, repo grid, filters, activity, language mix
   ===================================================================== */
/* =====================================================================
   LIVE STATUS — a project with a real URL is only "Live" if it answers.
   A CSP-safe no-cors request resolves for any HTTP response and rejects on
   a network failure, which is exactly the distinction we need: reachable vs
   not. Anything that fails is reported Offline, with a reason.
   ===================================================================== */
const liveState = new Map();          // project id -> { state, note }

function liveUrlOf(p){
  if (p.action && p.action.kind === 'live' && p.action.href) return p.action.href;
  if (p.live && p.live.url) return p.live.url;
  return null;
}

async function pingLive(p){
  const url = liveUrlOf(p);
  if (!url) return;
  const id = idOf(p);
  const prev = liveState.get(id);
  liveState.set(id, { state: 'checking', note: prev ? prev.note : '' });

  let ok = false, reason = '';
  try {
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 8000);
    /* no-cors: an opaque response still proves the server answered. */
    await fetch(url, { mode: 'no-cors', cache: 'no-store', signal: ctl.signal, redirect: 'follow' });
    clearTimeout(to);
    ok = true;
  } catch (e) {
    reason = e && e.name === 'AbortError'
      ? 'The site did not respond within eight seconds.'
      : 'The site could not be reached at all.';
  }

  if (ok){
    liveState.set(id, { state: 'live', note: '' });
  } else {
    liveState.set(id, {
      state: 'offline',
      note: (p.offlineReason ? p.offlineReason + ' ' : '') + reason
    });
  }
  renderFeatures();
  if (openCaseId === id) renderCases(true);
}

function liveFor(p){
  return liveState.get(idOf(p)) || null;
}

/* CFN matters most, so it is always checked first, on every load.
   Everything else follows in the background, one at a time, so a slow
   connection is never saturated and the page never waits on them. */
let liveRun = 0;
async function pingAllLive(){
  const run = ++liveRun;
  const targets = projects.filter(p => liveUrlOf(p));
  if (!targets.length) return;

  const priority = targets.filter(p => idOf(p) === 'cfnkurties');
  const rest = targets.filter(p => idOf(p) !== 'cfnkurties');

  /* the one that matters: checked immediately, before anything else */
  for (const p of priority){
    if (run !== liveRun) return;
    await pingLive(p);
  }

  /* the others: staggered, and abandoned if a newer run started */
  const queue = rest.slice();
  const worker = async () => {
    while (queue.length){
      if (run !== liveRun) return;
      const p = queue.shift();
      await pingLive(p);
      if (run !== liveRun) return;
      await sleep(120);
    }
  };
  await Promise.all([worker(), worker()]);
}

/* A project's status is re-checked whenever its case study is opened. */
function pingOne(id){
  const p = find(id);
  if (!p || !liveUrlOf(p)) return;
  pingLive(p);
}

/* The status shown on a card and in the modal, resolved from content + ping. */
function statusOf(p){
  const live = liveFor(p);
  if (live){
    if (live.state === 'checking') return 'Checking…';
    return live.state === 'live' ? 'Live' : 'Offline';
  }
  return p.status || (p.data && p.data.archived ? 'Archived' : null);
}

function actionButtons(p){
  const a = primary(p), id = esc(idOf(p));
  const files = filesOf(p);
  let main = '';
  /* Every packaged file lives in the case study's Downloads tab — one home for
     releases, per board and per platform, instead of a scattered shortcut. */
  if (files.length)
    main = `<button class="link" type="button" data-case="${id}" data-tab="download"><span>${p.flash ? 'Get firmware' : 'Downloads'}</span>${ICON.down}</button>`;
  else if (a.kind === 'source')
    main = `<button class="link" type="button" data-case="${id}" data-tab="download"><span>Downloads</span>${ICON.down}</button>`;
  else if (a.kind === 'live' || a.kind === 'link')
    main = `<a class="link" href="${esc(safe(a.url))}"${a.note ? ` title="${esc(a.note)}"` : ''} target="_blank" rel="noopener"><span>${esc(a.label)}</span>${ICON.arrow}</a>`;
  return `${main}<button class="link" type="button" data-case="${id}"><span>Case study</span>${ICON.chev}</button>`;
}

function renderFeatures(){
  const box = $('#featured');
  if (!box) return;
  const feat = projects.filter(p => p.featured);
  box.innerHTML = feat.map((p, i) => {
    const meta = p.meta || [p.year, (p.cats || [])[0] ? (p.cats || [])[0].toLowerCase() : null].filter(Boolean).join(' · ');
    return `<article class="fpanel glass fx" data-id="${esc(idOf(p))}" data-tilt="2.2" style="--d:${(i % 3) * 90}ms">
      <div class="fpanel__shot-wrap">
        <button class="fshot" type="button" data-case="${esc(idOf(p))}" aria-label="Open ${esc(p.title)} case study">
          <span class="art" data-art="${esc(p.image || idOf(p))}" aria-hidden="true"></span>
          <img src="${esc(imageOf(p))}" alt="" loading="lazy" decoding="async" onerror="this.remove()">
        </button>
      </div>
      <div class="fpanel__body">
        <div>
          <div class="feature__meta"><i aria-hidden="true"></i><span>${esc(meta)}</span>${statusOf(p) ? `<span class="feature__status" data-live="${esc((liveFor(p) || {}).state || '')}">${esc(statusOf(p))}</span>` : ''}</div>
          <h3>${esc(p.title)}</h3>
          <p class="tag">${esc(p.tagline || '')}</p>
          <p class="sum">${esc(p.summary)}</p>
          <ul class="points">${(p.highlights || p.points || []).slice(0, 3).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
        <div class="fpanel__acts">${actionButtons(p)}</div>
      </div>
      <i class="fpanel__dim" aria-hidden="true"></i>
    </article>`;
  }).join('');
  paintArt(box);
  $$('.fx', box).forEach(observeReveal);
  sweepReveal();
  if (typeof layoutPanels === 'function') layoutPanels();
}

/* ---------- repo grid ---------- */
const LANG_ABBR = { Python:'Py', JavaScript:'JS', TypeScript:'TS', C:'C', 'C++':'C++', 'C#':'C#', CSS:'CSS', HTML:'HTML', Shell:'Sh', Java:'Jv', Go:'Go', Rust:'Rs', Kotlin:'Kt', Swift:'Sw', PHP:'PHP', Dart:'Dt', Lua:'Lua', Ruby:'Rb', SCSS:'SCSS', Vue:'Vue', Svelte:'Sv', 'Jupyter Notebook':'Nb', Batchfile:'Bat', PowerShell:'PS' };
const abbr = l => l ? (LANG_ABBR[l] || String(l).slice(0, 2)) : '—';

function cardHTML(r, i){
  const isNew = r.created_at && (Date.now() - Date.parse(r.created_at)) / 864e5 <= CONFIG.newBadgeDays;
  const p = projects.find(x => x.data && x.data.name === r.name);
  const caseId = p ? idOf(p) : null;
  const meta = [];
  if (r.stars) meta.push(`<span class="m">${ICON.star}${r.stars}</span>`);
  if (r.forks) meta.push(`<span class="m">${ICON.fork}${r.forks}</span>`);
  if (r.pushed_at) meta.push(`<span class="m" data-time="${esc(r.pushed_at)}">Updated ${ago(r.pushed_at)}</span>`);
  return `<article class="repo glass fx${i === 0 ? ' is-lead' : ''}" data-tilt="4" data-lang="${esc(r.language || 'Other')}" data-repo="${esc(r.name)}" style="--d:${(i % 3) * 80}ms">
    <div class="repo__top">
      <span class="repo__badge" title="${esc(r.language || 'No language detected')}">${esc(abbr(r.language))}</span>
      ${isNew ? '<span class="repo__new">New</span>' : ''}
      ${r.homepage ? `<a class="repo__site" href="${esc(safe(r.homepage))}" target="_blank" rel="noopener">Live site ${ICON.arrow}</a>` : ''}
    </div>
    <h3 class="repo__name"><a class="repo__link" href="https://github.com/${esc(CONFIG.user)}/${esc(r.name)}" target="_blank" rel="noopener">${esc(r.name)}</a></h3>
    <p class="repo__desc">${esc(r.description || (p && p.tagline) || 'No description yet.')}</p>
    <div class="repo__meta">
      ${meta.join('')}
      ${caseId ? `<button class="repo__case" type="button" data-case="${esc(caseId)}">Case study ${ICON.chev}</button>` : ''}
      <span class="repo__go" aria-hidden="true">${ICON.arrow}</span>
    </div>
  </article>`;
}

const grid = $('#repoGrid'), filtersEl = $('#filters');
let lastRepoSig = '';

function visibleRepos(list){
  return (list || repos)
    .filter(r => (CONFIG.showForks || !r.fork) && !CONFIG.hide.concat(C.hide || []).map(h => h.toLowerCase()).includes(r.name.toLowerCase()))
    .sort((a, b) => (b.pushed_at ? Date.parse(b.pushed_at) : 0) - (a.pushed_at ? Date.parse(a.pushed_at) : 0));
}

function buildFilters(list){
  if (!filtersEl) return;
  const counts = new Map();
  list.forEach(r => { const k = r.language || 'Other'; counts.set(k, (counts.get(k) || 0) + 1); });
  const langs = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  filtersEl.innerHTML = [`<button class="chip" type="button" aria-pressed="true" data-f="All">All<sup>${list.length}</sup></button>`]
    .concat(langs.map(([l, c]) => `<button class="chip" type="button" aria-pressed="false" data-f="${esc(l)}">${esc(l)}<sup>${c}</sup></button>`)).join('');
}

function buildGrid(list){
  if (!grid) return;
  grid.innerHTML = list.map(cardHTML).join('');
  grid.setAttribute('aria-busy', 'false');
  $$('.fx', grid).forEach(observeReveal);
  paintArt(grid);
  sweepReveal();
}

function filterGrid(lang){
  if (!grid) return;
  const cards = $$('.repo', grid);
  const first = new Map(cards.map(c => [c, c.getBoundingClientRect()]));
  cards.forEach(c => { c.hidden = !(lang === 'All' || c.dataset.lang === lang); });
  cards.forEach(c => {
    if (c.hidden) return;
    c.classList.add('in');
    if (reduced) return;
    const f = first.get(c), l = c.getBoundingClientRect();
    if (!f.width){
      c.animate([{ opacity: 0, filter: 'blur(14px)', transform: 'scale(.94)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' });
    } else {
      const dx = f.left - l.left, dy = f.top - l.top;
      if (dx || dy) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
  });
}
if (filtersEl) filtersEl.addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  $$('.chip', filtersEl).forEach(c => c.setAttribute('aria-pressed', String(c === b)));
  filterGrid(b.dataset.f);
});

/* ---------- animated counters ---------- */
function countTo(el, target){
  const from = parseInt(el.textContent, 10) || 0;
  if (reduced || from === target){ el.textContent = target; return; }
  const t0 = performance.now(), dur = 1300;
  (function step(now){
    const k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(2, -10 * k);
    el.textContent = Math.round(lerp(from, target, k === 1 ? 1 : e));
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}
function setStat(id, v){
  const el = $('#' + id); if (!el) return;
  el.dataset.target = v;
  const fx = el.closest('.fx');
  if (!fx || fx.classList.contains('in')) countTo(el, v);
}

/* ---------- sync status ---------- */
function updateSync(res){
  if (!res) return;
  const box = $('#sync'), txt = $('#syncText');
  if (!box || !txt) return;
  const source = res.source || 'loading';
  box.dataset.state = source;
  const at = res.at || (current && current.at);
  const rel = at ? ago(new Date(at).toISOString()) : '';
  txt.textContent =
      source === 'live' ? `Synced with GitHub ${rel}`
    : source === 'cache' ? `Synced with GitHub ${rel} · checking for updates`
    : source === 'rate' ? rateText()
    : source === 'stale' ? `GitHub didn’t answer — showing the copy from ${rel}`
    : source === 'snapshot' ? 'Waiting for GitHub — showing the saved copy'
    : source === 'data' ? `Synced from GitHub ${ago(DATA.generatedAt)}`
    : 'Syncing with GitHub';
}

/* ---------- activity ---------- */
let latestEv = null, latestEvSource = '';
function eventVerb(ev){
  if (ev.type === 'PushEvent'){ const n = ev.commits || 1; return `pushed ${n} commit${n === 1 ? '' : 's'}`; }
  if (ev.type === 'PullRequestEvent'){
    if (ev.merged) return 'merged a pull request';
    if (ev.action === 'closed') return 'closed a pull request';
    if (ev.action === 'reopened') return 'reopened a pull request';
    return 'opened a pull request';
  }
  if (ev.type === 'IssuesEvent') return `${ev.action || 'opened'} an issue`;
  return { CreateEvent:'was created', WatchEvent:'was starred', ForkEvent:'was forked', ReleaseEvent:'released a new version', DeleteEvent:'was cleaned up' }[ev.type] || 'had activity';
}
function eventPhrase(ev){
  const name = String(ev.repo || '').split('/').pop();
  if (ev.type === 'PushEvent'){ const n = ev.commits || 1; return `pushed ${n} commit${n === 1 ? '' : 's'} to ${name}`; }
  if (ev.type === 'PullRequestEvent'){
    if (ev.merged) return `merged a pull request in ${name}`;
    if (ev.action === 'closed') return `closed a pull request in ${name}`;
    if (ev.action === 'reopened') return `reopened a pull request in ${name}`;
    return `opened a pull request in ${name}`;
  }
  if (ev.type === 'IssuesEvent') return `${ev.action || 'opened'} an issue in ${name}`;
  if (ev.type === 'WatchEvent') return `starred ${name}`;
  if (ev.type === 'ForkEvent') return `forked ${name}`;
  if (ev.type === 'ReleaseEvent') return `released a new version of ${name}`;
  if (ev.type === 'CreateEvent') return `created ${name}`;
  if (ev.type === 'DeleteEvent') return `cleaned up ${name}`;
  return `worked on ${name}`;
}
function updateLiveLine(list){
  const el = $('#liveLine'); if (!el) return;
  if (latestEv){
    const lead = latestEvSource === 'snapshot' ? 'Saved copy' : 'Latest on GitHub';
    el.textContent = `${lead}: ${eventPhrase(latestEv)} · ${ago(latestEv.at)}`;
    return;
  }
  const rs = list || (current ? visibleRepos(current.repos) : visibleRepos());
  const top = [...rs].filter(r => r.pushed_at).sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at))[0];
  el.textContent = top ? `Latest on GitHub: pushed to ${top.name} · ${ago(top.pushed_at)}` : `${rs.length} projects on GitHub`;
}
/* The activity feed and language-mix panels were removed from the page;
   these keep the data pipeline alive for the hero's live line only. */
function renderActivity(list, source){
  const sorted = [...(list || [])].sort((a, b) => Date.parse(b.at || 0) - Date.parse(a.at || 0));
  latestEv = sorted.find(ev => ev.type === 'PushEvent' || ev.type === 'PullRequestEvent') || null;
  latestEvSource = source || '';
  updateLiveLine();
}
function activityFromData(){
  return visibleRepos()
    .filter(r => r.pushed_at)
    .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
    .slice(0, 6)
    .map(r => ({ type: 'PushEvent', repo: `${CONFIG.user}/${r.name}`, at: r.pushed_at, commits: 0 }));
}
function renderMix(){}

function applyStats(){
  const el = $('#profStats'); if (!el) return;
  const list = visibleRepos();
  const bits = [`${list.length} public repo${list.length === 1 ? '' : 's'}`];
  bits.push(`${list.reduce((a, r) => a + (r.stars || 0), 0)} stars`);
  el.textContent = bits.join(' · ');
}

/* ---------- top-level render ---------- */
function render(res){
  if (res) current = res;
  const src = current && current.repos ? current.repos : repos;
  const list = visibleRepos(src);
  const sig = list.map(r => [r.name, r.pushed_at, r.stars, r.language, (r.description || '').slice(0, 80)].join('|')).join('\n');
  if (sig !== lastRepoSig){
    buildFilters(list);
    buildGrid(list);
    lastRepoSig = sig;
  }
  setStat('statRepos', list.length);
  setStat('statStars', list.reduce((a, r) => a + (r.stars || 0), 0));
  setStat('statLangs', new Set(list.map(r => r.language).filter(Boolean)).size);
  updateLiveLine(list);
  renderMix(list);
  applyStats();
  updateSync(current);
}

/* =====================================================================
   GITHUB SYNC — live fetch with ETags, cached copy, saved snapshot
   ===================================================================== */
const API_REPOS  = `https://api.github.com/users/${CONFIG.user}/repos?per_page=100&sort=pushed&direction=desc`;
const API_EVENTS = `https://api.github.com/users/${CONFIG.user}/events/public?per_page=12`;
const API_ME     = `https://api.github.com/users/${CONFIG.user}`;
const K_REPOS = `gh-repos:${CONFIG.user}`, K_EVENTS = `gh-events:${CONFIG.user}`, K_PROF = `gh-prof:${CONFIG.user}`;
const REVALIDATE_MS = CONFIG.revalidateSeconds * 1000;
let current = null, rateBlockedUntil = 0, rateTimer = 0;
const revalidated = { repos: 0, events: 0 };

function cacheGet(key){ try { return JSON.parse(store.get(key) || 'null'); } catch { return null; } }
function cacheSet(key, v){ try { store.set(key, JSON.stringify(v)); } catch {} }

/* One GitHub call. ETags make repeat checks free — GitHub doesn't count a 304 against the limit. */
async function ghJSON(url, key){
  const hit = cacheGet(key);
  const headers = { Accept: 'application/vnd.github+json' };
  if (hit && hit.etag) headers['If-None-Match'] = hit.etag;
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 9000);
  let res;
  try { res = await fetch(url, { headers, signal: ctl.signal }); }
  finally { clearTimeout(to); }
  if (res.status === 304 && hit){ cacheSet(key, { t: Date.now(), etag: hit.etag, data: hit.data }); return hit.data; }
  if (!res.ok){
    const limited = (res.status === 403 || res.status === 429) && res.headers.get('x-ratelimit-remaining') === '0';
    if (limited){
      rateBlockedUntil = Math.max(rateBlockedUntil, (+res.headers.get('x-ratelimit-reset') || 0) * 1000 || Date.now() + 900000);
      const e = new Error('rate limited'); e.rate = true; throw e;
    }
    throw new Error('HTTP ' + res.status);
  }
  const data = await res.json();
  cacheSet(key, { t: Date.now(), etag: res.headers.get('etag'), data });
  return data;
}

const repoSig = list => list.map(r => [r.name, r.pushed_at, r.stars, r.forks, r.language, (r.description || '').slice(0, 90)].join('|')).join('\n');
const normEvents = raw => (Array.isArray(raw) ? raw : []).map(ev => ({
  type: ev.type, repo: (ev.repo && ev.repo.name) || '', at: ev.created_at,
  commits: ev.payload && ev.payload.commits ? ev.payload.commits.length : 0,
  action: (ev.payload && ev.payload.action) || '',
  merged: !!(ev.payload && ev.payload.pull_request && ev.payload.pull_request.merged)
})).filter(ev => ev.repo && !ev.repo.endsWith('/.github') && ev.repo.startsWith(CONFIG.user + '/'));

function rateText(){
  if (!rateBlockedUntil || Date.now() > rateBlockedUntil) return 'GitHub’s hourly limit is used up — syncing again when it resets';
  const t = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(rateBlockedUntil));
  return `GitHub’s hourly limit is used up — auto-sync resumes ${t} IST`;
}
function scheduleRateRetry(){
  clearTimeout(rateTimer);
  const ms = rateBlockedUntil - Date.now();
  if (ms > 0 && ms < 45 * 60000)
    rateTimer = setTimeout(() => { refreshRepos({ force: true, quiet: true }); refreshEvents({ quiet: true }); }, ms + 3000);
}

const cleanDesc = s => String(s || '')
  .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
  .replace(/(^|\s):[a-z0-9_+-]+:(?=\s|$)/gi, ' ')
  .replace(/\s+/g, ' ').trim();

/* API repo -> the shape the rest of the page reads */
function normalize(r){
  return {
    name: r.name,
    description: cleanDesc(r.description) || null,
    language: r.language || null,
    stars: r.stargazers_count || 0,
    forks: r.forks_count || 0,
    fork: !!r.fork,
    archived: !!r.archived,
    pushed_at: r.pushed_at || null,
    created_at: r.created_at || null,
    default_branch: r.default_branch || 'main',
    topics: r.topics || [],
    homepage: /^https?:\/\//i.test(r.homepage || '') ? r.homepage : '',
    license: r.license && r.license.spdx_id !== 'NOASSERTION' ? r.license.spdx_id : null,
    release: null,
    readme: undefined
  };
}

/* Merge a fresh API list over the snapshot: keep release/readme we already have,
   keep the snapshot when the API copy is older (a lagging API is worse than the file). */
function mergeRepos(list){
  const snapshot = new Map(repos.map(r => [r.name, r]));
  let changed = false;
  const merged = list.map(r => {
    const old = snapshot.get(r.name);
    if (old && old.pushed_at && r.pushed_at && Date.parse(old.pushed_at) > Date.parse(r.pushed_at)) return old;
    if (!old){
      changed = true;
      return r;
    }
    const next = { ...old, ...r, release: old.release || r.release, readme: old.readme };
    if (old.pushed_at !== r.pushed_at || old.stars !== r.stars || old.description !== r.description || old.language !== r.language) changed = true;
    return next;
  });
  /* keep snapshot-only repos that the API list did not return (private, renamed, or a fork) */
  for (const old of repos) if (!list.some(r => r.name === old.name) && !old.fork) merged.push(old);
  return { merged, changed };
}

async function refreshRepos({ force = false, quiet = false } = {}){
  if (PREVIEW) return false;
  if (!force && Date.now() < rateBlockedUntil){ updateSync({ source: 'rate' }); scheduleRateRetry(); return false; }
  if (!force && Date.now() - revalidated.repos < REVALIDATE_MS) return false;
  revalidated.repos = Date.now();
  try {
    const raw = await ghJSON(API_REPOS, K_REPOS);
    if (!Array.isArray(raw) || !raw.length || raw.length >= 100) return false;
    const list = raw.map(normalize);
    const { merged, changed } = mergeRepos(list);
    const before = repoSig(repos);
    repos = merged;
    if (changed || repoSig(repos) !== before){
      buildModel();
      renderFeatures();
      render({ repos, source: 'live', at: Date.now() });
    } else {
      current = { repos, source: 'live', at: Date.now() };
      updateSync(current);
    }
    return true;
  } catch (e){
    if (e && e.rate){
      updateSync({ source: 'rate' }); scheduleRateRetry();
      if (!quiet) toast('GitHub is rate-limiting this network — the page will refresh itself when the limit resets');
    } else if (current){
      updateSync({ source: current.source === 'snapshot' ? 'snapshot' : 'stale', at: current.at });
    }
    return false;
  }
}

async function refreshEvents({ quiet = false } = {}){
  if (PREVIEW) return;
  if (Date.now() < rateBlockedUntil) return;
  if (Date.now() - revalidated.events < REVALIDATE_MS) return;
  revalidated.events = Date.now();
  try { renderActivity(normEvents(await ghJSON(API_EVENTS, K_EVENTS)), 'live'); }
  catch (e){
    if (!quiet && e && e.rate) scheduleRateRetry();
    const hit = cacheGet(K_EVENTS);
    if (hit && hit.data && hit.data.length) renderActivity(normEvents(hit.data), 'cache');
  }
}

async function refreshProfile(){
  if (PREVIEW) return;
  if (Date.now() < rateBlockedUntil) return;
  try {
    const p = await ghJSON(API_ME, K_PROF);
    const av = $('#profAvatar');
    if (av && p.avatar_url) av.src = p.avatar_url + (p.avatar_url.includes('?') ? '&' : '?') + 's=144';
    const since = $('#profSince');
    if (since && p.created_at) since.textContent = new Date(p.created_at).getFullYear();
  } catch {}
}

/* A single repo's release, checked lazily from the case-study modal.
   404s (no release published) are negatively cached for 24h in memory and
   localStorage so repeat opens never keep burning GitHub's hourly limit. */
const REL_HIT_TTL = 600000;
const REL_MISS_TTL = 86400000;
const releaseMemo = new Map();
const releaseInFlight = new Map();

function readRelCache(repo){
  const key = `gh-rel:${repo}`;
  const mem = releaseMemo.get(repo);
  if (mem && typeof mem.t === 'number'){
    const ttl = (mem.miss || mem.rel === null) ? REL_MISS_TTL : REL_HIT_TTL;
    if (Date.now() - mem.t < ttl) return mem;
    releaseMemo.delete(repo);
  }
  try {
    const c = JSON.parse(store.get(key) || 'null');
    if (c && typeof c.t === 'number'){
      const miss = !!(c.miss || c.rel === null);
      if (Date.now() - c.t < (miss ? REL_MISS_TTL : REL_HIT_TTL)){
        const entry = { t: c.t, rel: c.rel || null, miss };
        releaseMemo.set(repo, entry);
        return entry;
      }
    }
  } catch {}
  return null;
}

function writeRelCache(repo, rel, miss){
  const entry = { t: Date.now(), rel: rel || null, miss: !!miss };
  releaseMemo.set(repo, entry);
  store.set(`gh-rel:${repo}`, JSON.stringify(entry));
}

async function fetchRelease(repo){
  const snap = (DATA.repos || []).find(r => r.name === repo);
  const snapRel = (snap && snap.release) || null;
  if (PREVIEW) return snapRel;
  const cached = readRelCache(repo);
  if (cached) return cached.miss ? snapRel : cached.rel;
  if (Date.now() < rateBlockedUntil) return snapRel;
  if (releaseInFlight.has(repo)) return releaseInFlight.get(repo);

  const req = (async () => {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 8000);
    try {
      const res = await fetch(`https://api.github.com/repos/${CONFIG.user}/${repo}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: ctl.signal
      });
      if (res.status === 404){
        writeRelCache(repo, null, true);
        return snapRel;
      }
      if ((res.status === 403 || res.status === 429) && res.headers.get('x-ratelimit-remaining') === '0'){
        rateBlockedUntil = Math.max(rateBlockedUntil, (+res.headers.get('x-ratelimit-reset') || 0) * 1000 || Date.now() + 900000);
        updateSync({ source: 'rate' });
        scheduleRateRetry();
        return snapRel;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const j = await res.json();
      const rel = {
        tag: j.tag_name,
        published_at: j.published_at,
        assets: (j.assets || []).map(a => ({ name: a.name, size: a.size, url: a.browser_download_url }))
      };
      writeRelCache(repo, rel, false);
      return rel;
    } catch {
      /* A failed check (offline, or GitHub's hourly limit) must not wipe the
         release we already know about — fall back to the synced snapshot. */
      return snapRel;
    } finally {
      clearTimeout(to);
      releaseInFlight.delete(repo);
    }
  })();

  releaseInFlight.set(repo, req);
  return req;
}

/* A README that was not in the snapshot gets read from raw GitHub. */
async function fetchReadme(repo){
  if (PREVIEW) return '';
  try {
    const r = await fetch(`https://raw.githubusercontent.com/${CONFIG.user}/${repo.name}/${repo.default_branch || 'main'}/README.md`);
    return r.ok ? await r.text() : '';
  } catch { return ''; }
}

async function bootRepos(){
  const hit = cacheGet(K_REPOS);
  if (hit && hit.data && Array.isArray(hit.data) && hit.data.length){
    /* Cached API rows never carry release/readme data, so put back whatever the
       snapshot already knew — otherwise Downloads falls back to source-only. */
    const snap = new Map((DATA.repos || []).map(r => [r.name, r]));
    repos = hit.data.map(normalize).map(r => {
      const s = snap.get(r.name);
      if (!s) return r;
      return { ...r, release: s.release || r.release, readme: s.readme };
    });
    buildModel();
    render({ repos, source: 'cache', at: hit.t });
  }
  await refreshRepos();
  if (!current){
    current = { repos, source: DATA.generatedAt ? 'data' : 'snapshot', at: DATA.generatedAt ? Date.parse(DATA.generatedAt) : null };
    render(current);
  }
}
async function bootActivity(){
  const hit = cacheGet(K_EVENTS);
  if (hit && hit.data && hit.data.length) renderActivity(normEvents(hit.data), 'cache');
  await refreshEvents({ quiet: true });
  if (!latestEv) renderActivity(activityFromData(), 'snapshot');
}

/* =====================================================================
   CASE-STUDY MODAL — overview / downloads / read me, all data-backed
   ===================================================================== */
let openCaseId = null, lastFocus = null, caseTab = 'overview', caseBoard = null;
const modalEl = $('#modal'), modalBody = $('#modalBody');

function caseLinks(p, d){
  const bits = [];
  if (d) bits.push(`<a class="btn btn--glass" href="https://github.com/${esc(CONFIG.user)}/${encodeURIComponent(d.name)}" target="_blank" rel="noopener"><span>View on GitHub</span>${ICON.arrow}</a>`);
  if (p.live) bits.push(`<a class="btn btn--glass" href="${esc(safe(p.live.url))}" target="_blank" rel="noopener"><span>${esc(p.live.label || 'Open live site')}</span>${ICON.arrow}</a>`);
  if (p.action && p.action.href && (!p.live || p.action.href !== p.live.url))
    bits.push(`<a class="btn btn--glass" href="${esc(safe(p.action.href))}" target="_blank" rel="noopener"><span>${esc(p.action.label || 'Open')}</span>${ICON.arrow}</a>`);
  const files = filesOf(p);
  if (files.length && !(p.flash && files.some(f => f.board))){
    const match = files.find(f => f.os === OS && f.rank < 8) || files[0];
    bits.push(`<a class="btn btn--solid" ${dl(match.url, match.name, match.size)}><span>Download ${esc(match.label.toLowerCase())}</span>${ICON.down}</a>`);
  }
  return bits.join('');
}

function overviewPane(p){
  const d = p.data;
  const facts = d ? [
    ['Language', d.language], ['Licence', d.license], ['Latest release', d.release && d.release.tag],
    ['Updated', d.pushed_at ? ago(d.pushed_at) : null], ['Stars', d.stars || null]
  ].filter(f => f[1]) : [];
  const story = p.story || (p.summary ? [p.summary] : []);
  const hl = p.highlights || p.points || [];
  return `<div class="case__grid">
    <div class="case__story">${story.map(t => `<p>${esc(t)}</p>`).join('')}
      ${p.steps ? `<div><h4 class="case__relhead" style="margin:18px 0 10px"><span>How to run it</span></h4><ol class="case__steps">${p.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>` : ''}
      ${p.note ? `<p class="case__warn">${esc(p.note)}</p>` : ''}
      ${p.action && p.action.note ? `<p class="case__warn">${esc(p.action.note)}</p>` : ''}
    </div>
    <div class="case__col">
      ${hl.length ? `<section><div class="case__relhead"><h4>Highlights</h4></div><ul class="case__hl">${hl.map(h => `<li>${ICON.check}<span>${esc(h)}</span></li>`).join('')}</ul></section>` : ''}
      <section>
        <div class="case__relhead"><h4>Spec sheet</h4></div>
        <dl class="case__spec">
          ${p.year ? `<div><dt>Year</dt><dd>${esc(p.year)}</dd></div>` : ''}
          ${facts.length ? facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('') : ''}
          ${(p.cats && p.cats.length) ? `<div><dt>Kind</dt><dd>${esc(p.cats.join(' · '))}</dd></div>` : ''}
        </dl>
        ${(p.stack && p.stack.length) ? `<ul class="case__stack">${p.stack.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
      </section>
    </div>
  </div>`;
}

function downloadPane(p){
  const d = p.data;
  if (!d){
    const a = p.action;
    const live = liveFor(p);
    /* The visit button is rendered once, by renderCases' own CTA — not here. */
    const note = live && live.state === 'offline'
      ? `<p class="case__warn"><b>Offline.</b> ${esc(live.note || 'The site could not be reached.')}</p>`
      : live && live.state === 'live'
        ? `<p class="case__note"><b>Online.</b> The site answered when this page loaded.</p>`
        : live && live.state === 'checking'
          ? `<p class="case__note">Checking the site…</p>`
          : '';
    return `<div class="case__story">
      <p>${p.noDownload ? 'This one has no download — it is a live product.' : 'There is nothing packaged to download here.'}</p>
      ${note}
      ${a && a.note && !(live && live.state === 'offline') ? `<p class="case__warn">${esc(a.note)}</p>` : ''}
    </div>`;
  }
  const files = filesOf(p), rel = d.release;
  const row = f => `<div class="case__relrow">${ICON.box}<div><b>${esc(f.label)}</b><span>${esc(f.name)}, ${esc(size(f.size) || 'size unknown')}</span></div>
    <a href="${esc(safe(f.url))}" data-dl="${esc(f.name)}" data-size="${esc(size(f.size))}" target="_blank" rel="noopener" aria-label="Download ${esc(f.name)}">${ICON.down}</a></div>`;
  let out = '';
  if (rel) out += `<div class="case__dlhead"><h4>${esc(rel.tag)}</h4><span>Published ${esc(fmtDate(rel.published_at))}</span></div>`;

  const order = Object.keys(BOARDS);
  const boards = [...new Set(files.filter(f => f.board).map(f => f.board))].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  if (p.flash && boards.length){
    const b = boards.includes(caseBoard) ? caseBoard : boards.includes('esp32') ? 'esp32' : boards[0];
    caseBoard = b;
    const info = BOARDS[b];
    out += `<div class="case__boards" role="group" aria-label="Choose your board">${boards.map(x =>
      `<button class="chip" type="button" data-board="${esc(x)}" aria-pressed="${x === b}">${esc(BOARDS[x] ? BOARDS[x].name : x.toUpperCase())}</button>`).join('')}</div>
      <div class="case__rel">${files.filter(f => f.board === b).map(row).join('')}</div>`;
    if (info) out += `<div class="case__dlhead" style="margin-top:6px"><h4>Flash addresses for ${esc(info.name)}</h4></div>
      <table class="case__offsets"><tr><th>File in the zip</th><th>Address</th></tr>
        <tr><td>bootloader.bin</td><td>${esc(info.boot)}</td></tr>
        <tr><td>partition-table.bin</td><td>0x8000</td></tr>
        <tr><td>ota_data_initial.bin</td><td>0xf000</td></tr>
        <tr><td>aerolink.bin</td><td>0x20000</td></tr></table>`;
    const other = files.filter(f => !f.board);
    if (other.length) out += `<div class="case__rel">${other.map(row).join('')}</div>`;
  } else if (files.length){
    out += `<div class="case__rel">${files.map(row).join('')}</div>`;
  } else {
    out += `<p class="case__warn">There is no packaged release for this project yet. You can download the source code.</p>`;
  }

  out += `<div class="case__dlhead" style="margin-top:6px"><h4>Source code</h4></div>
    <div class="case__rel"><div class="case__relrow">${ICON.box}<div><b>Source code (.zip)</b><span>The ${esc(d.default_branch || 'main')} branch, always current</span></div>
    <a href="${esc(safe(sourceURL(p)))}" data-dl="${esc(p.title)} source code" target="_blank" rel="noopener" aria-label="Download source code">${ICON.down}</a></div></div>`;
  const clone = `git clone https://github.com/${CONFIG.user}/${d.name}.git`;
  out += `<div class="case__clone"><code>${esc(clone)}</code><button type="button" data-copy="${esc(clone)}">Copy</button></div>`;
  const sums = rel && (rel.assets || []).find(a => /sha256|checksum/i.test(a.name));
  if (sums) out += `<p class="case__note">Want to verify a file? <a href="${esc(safe(sums.url))}" style="text-decoration:underline">Get the checksums</a>.</p>`;
  out += `<p class="case__note">Assets come straight from GitHub Releases. The list refreshes itself when a release changes.</p>`;
  if (d) out += `<div><a class="case__all" href="https://github.com/${CONFIG.user}/${encodeURIComponent(d.name)}/releases" target="_blank" rel="noopener">All releases on GitHub</a></div>`;
  return out;
}

function readmePane(p){
  const d = p.data;
  const link = d ? `https://github.com/${CONFIG.user}/${d.name}#readme` : null;
  if (d && d.readme){
    const caveat = p.flash && /0xe000/i.test(d.readme) ? '<p class="case__warn">For flashing, use the addresses on the Downloads tab. Some in this README do not match the current build.</p>' : '';
    return caveat + `<div class="case__readme">${markdown(d.readme, d.name, d.default_branch)}</div>`;
  }
  if (d && (d.readme === undefined || d.readmeState === 'loading')) return '<p class="case__warn">Loading the README…</p>';
  if (!d) return '<p class="case__warn">There is no repository behind this one, so there is no README to show.</p>';
  return `<p>${esc(p.summary || '')}</p><div class="case__cta"><a class="btn btn--solid" href="${esc(link)}" target="_blank" rel="noopener"><span>Read it on GitHub</span>${ICON.arrow}</a></div>`;
}

/* A small Markdown reader. Everything is escaped before any tag is added. */
function markdown(text, repo, branch){
  const base = `https://github.com/${CONFIG.user}/${repo}`;
  const url = u => {
    if (/^(https?:|mailto:)/i.test(u)) return u;
    if (u.startsWith('#')) return base + u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return null;
    return `${base}/blob/${branch}/${u.replace(/^\.?\//, '')}`;
  };
  const anchor = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener">${label}</a>`;
  const inline = s => {
    const codes = [];
    s = s.replace(/`([^`]+)`/g, (m, c) => `\u0000${codes.push(c) - 1}\u0000`);
    s = s.replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<\/?(?:p|img|a|br|div|sub|sup|kbd|b|i|u|details|summary|h[1-6]|picture|source|table|thead|tbody|tr|td|th|center|span|strong|em|video)\b[^>]*>/gi, '')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '');
    s = esc(s)
      .replace(/\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g, (m, label, u) => {
        if (!label.trim()) return '';
        const href = url(u.replace(/&amp;/g, '&'));
        return href ? anchor(href, label) : label;
      })
      .replace(/&lt;(https?:\/\/[^\s]+?)&gt;/g, (m, u) => anchor(u.replace(/&amp;/g, '&'), u))
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>');
    return s.replace(/\u0000(\d+)\u0000/g, (m, i) => `<code>${esc(codes[i])}</code>`);
  };
  const lines = String(text || '').replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').split('\n');
  const out = [];
  const listRe = /^\s*([-*+]|\d+\.)\s+(.*)$/;
  let para = [];
  const flush = () => { if (para.length){ const h = inline(para.join(' ')).trim(); if (h) out.push(`<p>${h}</p>`); para = []; } };
  for (let i = 0; i < lines.length; i++){
    const line = lines[i];
    let m;
    if ((m = line.match(/^\s*(```|~~~)/))){
      flush();
      const code = [];
      while (++i < lines.length && !lines[i].trim().startsWith(m[1])) code.push(lines[i]);
      out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`);
    } else if ((m = line.match(/^(#{1,6})\s+(.*)$/))){
      flush();
      const n = Math.min(m[1].length, 4);
      out.push(`<h${n}>${inline(m[2])}</h${n}>`);
    } else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)){
      flush(); out.push('<hr>');
    } else if (line.trim().startsWith('|') && /^\s*\|[\s:|-]+\|?\s*$/.test(lines[i + 1] || '')){
      flush();
      const cells = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => inline(c.trim()));
      let t = `<tr>${cells(line).map(c => `<th>${c}</th>`).join('')}</tr>`;
      i++;
      while ((lines[i + 1] || '').trim().startsWith('|')) t += `<tr>${cells(lines[++i]).map(c => `<td>${c}</td>`).join('')}</tr>`;
      out.push(`<div class="tw"><table>${t}</table></div>`);
    } else if (/^\s*>/.test(line)){
      flush();
      const q = [line.replace(/^\s*>\s?/, '')];
      while (/^\s*>/.test(lines[i + 1] || '')) q.push(lines[++i].replace(/^\s*>\s?/, ''));
      out.push(`<blockquote><p>${inline(q.join(' '))}</p></blockquote>`);
    } else if ((m = line.match(listRe))){
      flush();
      const tag = /\d/.test(m[1]) ? 'ol' : 'ul';
      const items = [m[2]];
      while (i + 1 < lines.length){
        const next = lines[i + 1], n = next.match(listRe);
        if (n) items.push(n[2]);
        else if (/^\s{2,}\S/.test(next) && !/^\s*(```|~~~)/.test(next)) items[items.length - 1] += ' ' + next.trim();
        else break;
        i++;
      }
      out.push(`<${tag}>${items.map(t => `<li>${inline(t)}</li>`).join('')}</${tag}>`);
    } else if (!line.trim()) flush();
    else para.push(line.trim());
  }
  flush();
  return out.join('');
}

function renderCases(keepScroll){
  const p = find(openCaseId); if (!p) return;
  const d = p.data;
  const tabs = [['overview', 'Overview']];
  if (d && !p.noDownload) tabs.push(['download', 'Downloads']);
  else if (p.action || p.live) tabs.push(['download', 'Visit']);
  if (d) tabs.push(['readme', 'Read me']);
  if (!tabs.some(([k]) => k === caseTab)) caseTab = 'overview';

  const meta = `<div class="case__meta"><span>${esc(p.year || '')}</span>${(p.cats || []).map(x => `<span>${esc(x)}</span>`).join('')}${d && d.license ? `<span>${esc(d.license)}</span>` : ''}</div>`;
  const head = `<div class="case__hero"><span class="art" aria-hidden="true">${art(p.image || idOf(p))}</span><img src="${esc(imageOf(p))}" alt="" loading="lazy" onerror="this.remove()"></div>
    <header class="case__head">
      <h3 class="case__title">${esc(p.title)}${statusOf(p) ? ` <span class="case__status" data-live="${esc((liveFor(p) || {}).state || '')}">${esc(statusOf(p))}</span>` : ''}</h3>
      <p class="case__tag">${esc(p.tagline || '')}</p>
      ${meta}
    </header>`;
  const pane = caseTab === 'download' ? downloadPane(p) : caseTab === 'readme' ? readmePane(p) : overviewPane(p);
  modalBody.innerHTML = `${head}<div class="case__body">
    <div class="case__tabs" role="tablist">${tabs.map(([k, l]) =>
      `<button class="case__tab" type="button" role="tab" aria-selected="${caseTab === k}" data-tab="${k}">${l}</button>`).join('')}</div>
    <div class="modal__body--tab" role="tabpanel">${pane}</div>
    ${caseLinks(p, d) ? `<div class="case__cta">${caseLinks(p, d)}</div>` : ''}
  </div>`;
  if (!keepScroll) modalBody.scrollTop = 0;
}

function switchTab(name){
  if (caseTab === name) return;
  caseTab = name;
  const y = modalBody.scrollTop;
  renderCases(true);
  modalBody.scrollTop = y;
}

function openCase(id, tab){
  const p = find(id); if (!p) return;
  if (!modalEl.classList.contains('is-open')) lastFocus = document.activeElement;
  openCaseId = id;
  caseTab = tab || 'overview';
  caseBoard = null;
  renderCases();
  modalEl.classList.add('is-open'); modalEl.setAttribute('aria-hidden', 'false');
  root.classList.add('is-lock');
  playSound('open');
  const x = $('.modal__x', modalEl); if (x) x.focus({ preventScroll: true });
  /* re-check this project's live status when its case study is opened */
  pingOne(id);
  /* lazily refresh the release and README, unless this project says not to */
  const repo = p.data && repos.find(r => r.name === p.data.name);
  if (repo && !p.noDownload) fetchRelease(repo.name).then(rel => {
    if (!rel || openCaseId !== id) return;
    const changed = !repo.release || repo.release.tag !== rel.tag;
    repo.release = rel;
    if (changed && openCaseId === id && caseTab === 'download') renderCases();
  });
  if (repo && repo.readme === undefined){
    repo.readmeState = 'loading';
    fetchReadme(repo).then(txt => {
      repo.readme = txt;
      repo.readmeState = 'done';
      buildModel();
      if (openCaseId === id && caseTab === 'readme') renderCases();
    });
  }
}
function closeCase(){
  if (!openCaseId) return;
  openCaseId = null;
  modalEl.classList.remove('is-open'); modalEl.setAttribute('aria-hidden', 'true');
  root.classList.remove('is-lock');
  playSound('close');
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  lastFocus = null;
}
function caseStudies(){
  document.addEventListener('click', e => {
    const opener = e.target.closest('[data-case]');
    if (opener){ e.preventDefault(); openCase(opener.dataset.case, opener.dataset.tab); return; }
    if (e.target.closest('#modal [data-close]')){ closeCase(); return; }
    const cp = e.target.closest('#modal [data-copy]');
    if (cp){ copyText(cp.dataset.copy).then(ok => toast(ok ? 'Clone command copied' : 'Copy failed')); return; }
    const tab = e.target.closest('.case__tab');
    if (tab){ switchTab(tab.dataset.tab); return; }
    const board = e.target.closest('#modal [data-board]');
    if (board){ caseBoard = board.dataset.board; renderCases(); return; }
    const caseLink = e.target.closest('#modal [data-dl]');
    if (caseLink){ toast(`Downloading ${caseLink.dataset.dl}${caseLink.dataset.size ? `, ${caseLink.dataset.size}` : ''}`); return; }
  });
  $$('#modal [data-close]').forEach(el => el.addEventListener('click', closeCase));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && openCaseId && !$('#palette').classList.contains('is-open')) closeCase();
  });
}

/* =====================================================================
   THEME — black <-> white, switched with a circular reveal
   ===================================================================== */
function applyTheme(next, persist = true){
  root.dataset.theme = next;
  if (persist) store.set('theme', next);
  const m = $('meta[name="theme-color"]'); if (m) m.content = next === 'dark' ? '#000000' : '#f4f4f4';
  const btn = $('#themeBtn');
  if (btn) btn.setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  readDot();
  dispatchEvent(new Event('themechange'));
}
function themeInit(){
  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark', false);
  const btn = $('#themeBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    playSound(next === 'light' ? 'themeLight' : 'themeDark');
    if (!document.startViewTransition || reduced || MOBILE){ applyTheme(next); return; }
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => applyTheme(next));
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 950, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  });
}

/* =====================================================================
   LOADER — real progress: fonts, then GitHub, then curtains
   ===================================================================== */
function runLoader(dataPromise){
  const el = $('#loader');
  if (!el) return Promise.resolve();
  if (reduced){ el.remove(); root.classList.remove('is-loading'); root.classList.add('is-ready'); const n = $('.name'); if (n) n.classList.add('in'); entered(); return Promise.resolve(); }
  const nameEl = $('.loader__name', el), bar = $('.loader__bar i', el), num = $('.loader__num', el), cap = $('.loader__cap', el);
  let seen = null; try { seen = sessionStorage.getItem('seen-loader'); sessionStorage.setItem('seen-loader', '1'); } catch {}
  const MIN = seen ? 800 : 1900;
  let target = 6, fontsDone = false, dataDone = false, shown = 0;
  const capped = (p, ms) => Promise.race([Promise.resolve(p).catch(() => {}), sleep(ms)]);
  capped(document.fonts ? document.fonts.ready : null, 2600).then(() => { fontsDone = true; target = Math.max(target, 46); });
  capped(dataPromise, 2800).then(() => { dataDone = true; target = Math.max(target, 90); });
  const t0 = performance.now();

  return new Promise(resolve => {
    function paint(p){
      const k = p / 100;
      nameEl.style.filter = `blur(${(Math.pow(1 - k, 1.7) * 28).toFixed(2)}px)`;
      nameEl.style.opacity = (.18 + .82 * k).toFixed(3);
      nameEl.style.letterSpacing = `${((1 - k) * .1 - .035).toFixed(4)}em`;
      bar.style.transform = `scaleX(${k.toFixed(4)})`;
      num.textContent = String(Math.round(p)).padStart(3, '0');
      const label = p < 46 ? 'Loading type' : p < 90 ? 'Syncing GitHub' : 'Ready';
      if (cap.textContent !== label) cap.textContent = label;
    }
    function finish(){
      el.classList.add('is-done');
      setTimeout(() => { root.classList.add('is-ready'); const n = $('.name'); if (n) n.classList.add('in'); entered(); }, 380);
      setTimeout(() => { el.remove(); root.classList.remove('is-loading'); resolve(); }, 1650);
    }
    (function tick(now){
      const time = clamp((now - t0) / MIN, 0, 1);
      const all = time >= 1 && ((fontsDone && dataDone) || now - t0 > 6500);
      const goal = all ? 100 : Math.min(Math.max(target, time * 62), 93);
      shown += (goal - shown) * (all ? .14 : .06);
      if (all && shown > 99.5) shown = 100;
      paint(shown);
      if (shown < 100){ if (document.hidden) setTimeout(() => tick(performance.now()), 120); else requestAnimationFrame(tick); }
      else finish();
    })(t0);
  });
}
function entered(){
  window.PORTFOLIO_ENTERED = true;
  dispatchEvent(new Event('entered'));
}

/* =====================================================================
   REVEAL — frosted -> in focus, on scroll
   ===================================================================== */
let reveal = null;
let observeReveal = () => {}, sweepReveal = () => {};
function splitWords(el){
  const text = el.textContent.trim().replace(/\s+/g, ' ');
  el.setAttribute('aria-label', text);
  el.innerHTML = text.split(' ').map((w, i) => `<span class="sw" aria-hidden="true"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ');
}
function revealInit(){
  $$('[data-split]').forEach(splitWords);
  const pending = new Set();
  const show = t => {
    t.classList.add('in');
    $$('[data-count]', t).forEach(b => countTo(b, +b.dataset.target || 0));
    if (reveal) reveal.unobserve(t);
    pending.delete(t);
  };
  reveal = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) show(en.target); }),
    { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  observeReveal = el => { pending.add(el); reveal.observe(el); };
  sweepReveal = () => {
    if (!pending.size) return;
    const edge = innerHeight * .94;
    [...pending].forEach(el => { if (el.getBoundingClientRect().top < edge) show(el); });
  };
  $$('.fx, [data-split], .contact__title').filter(el => !el.closest('.hero')).forEach(observeReveal);
}

/* =====================================================================
   GLASS — pointer-lit edges and tilt (delegated, so new cards work)
   ===================================================================== */
function glassFX(){
  if (!finePointer) return;
  let ev = null, queued = false;
  /* Tilt is written as CSS custom properties, never as an inline transform —
     .fpanel already uses transform:scale(var(--s)) for the sticky stack, and an
     inline transform would clobber it. */
  const process = () => {
    queued = false; if (!ev) return;
    const el = ev.target instanceof Element ? ev.target.closest('.glass') : null;
    if (!el) return;
    const r = el.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
    if (!reduced && el.dataset.tilt){
      const amp = parseFloat(el.dataset.tilt) || 5;
      el.style.setProperty('--rx', ((.5 - y / r.height) * amp).toFixed(2) + 'deg');
      el.style.setProperty('--ry', ((x / r.width - .5) * amp * 1.3).toFixed(2) + 'deg');
    }
  };
  document.addEventListener('pointermove', e => { ev = e; if (!queued){ queued = true; requestAnimationFrame(process); } }, { passive: true });
  document.addEventListener('pointerout', e => {
    const el = e.target instanceof Element ? e.target.closest('[data-tilt]') : null;
    if (el && !el.contains(e.relatedTarget)){ el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); }
  });
}

function magnets(){
  if (!finePointer || reduced) return;
  document.addEventListener('pointerover', e => {
    const el = e.target instanceof Element ? e.target.closest('[data-magnet]') : null;
    if (el) el.dataset.mag = '1';
  });
  document.addEventListener('pointermove', e => {
    const el = e.target instanceof Element ? e.target.closest('[data-magnet]') : null;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.transform = `translate3d(${((e.clientX - r.left - r.width / 2) * .26).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * .34).toFixed(1)}px,0)`;
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    const el = e.target instanceof Element ? e.target.closest('[data-magnet]') : null;
    if (el && !el.contains(e.relatedTarget)) el.style.transform = '';
  });
}

function cursor(){
  if (!finePointer || reduced) return;
  const dot = $('.cur--dot'), ring = $('.cur--ring');
  if (!dot || !ring) return;
  root.classList.add('has-cursor');
  let x = -100, y = -100, rx = -100, ry = -100, shown = false, raf = 0;
  const loop = () => {
    raf = 0;
    rx += (x - rx) * .17; ry += (y - ry) * .17;
    ring.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
    if (Math.abs(x - rx) + Math.abs(y - ry) > .3) raf = requestAnimationFrame(loop);
  };
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    if (!shown){ shown = true; rx = x; ry = y; dot.style.opacity = ring.style.opacity = 1; }
    dot.style.transform = `translate3d(${x}px,${y}px,0)`;
    const t = e.target instanceof Element && e.target.closest('a,button,.repo,.panel,.chip,.live');
    ring.classList.toggle('is-link', !!t);
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  root.addEventListener('mouseleave', () => { shown = false; dot.style.opacity = ring.style.opacity = 0; });
}

/* =====================================================================
   REACTIVE TYPE — letters swell toward the cursor (weight axis only)
   ===================================================================== */
function reactiveType(){
  const groups = $$('[data-react]').map(rootEl => {
    const letters = []; let n = 0;
    $$('.line', rootEl).forEach(line => {
      const txt = line.textContent; line.textContent = '';
      [...txt].forEach(ch => {
        const s = document.createElement('span');
        s.className = 'ch'; s.textContent = ch === ' ' ? '\u00A0' : ch; s.style.setProperty('--i', n);
        line.appendChild(s); letters.push({ el: s, i: n++, inf: 0, key: '' });
      });
    });
    return { rootEl, letters, vis: false, rects: null };
  });
  const setBase = l => { if (l.key !== 'base'){ l.key = 'base'; l.inf = 0; l.el.style.fontVariationSettings = "'wght' 340"; } };
  if (!groups.length) return;
  if (reduced || !finePointer){ groups.forEach(g => g.letters.forEach(setBase)); return; }
  const vio = new IntersectionObserver(es => es.forEach(en => { const g = groups.find(g => g.rootEl === en.target); if (g) g.vis = en.isIntersecting; }));
  groups.forEach(g => vio.observe(g.rootEl));
  let px = -9999, py = -9999, raf = 0, dirty = true, lastMove = -1e9;
  const kick = () => { if (!raf && !document.hidden && groups.some(g => g.vis)) raf = requestAnimationFrame(loop); };
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; lastMove = performance.now(); dirty = true; kick(); }, { passive: true });
  root.addEventListener('mouseleave', () => { px = py = -9999; });
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  addEventListener('resize', () => { dirty = true; });
  if (document.fonts) document.fonts.ready.then(() => { dirty = true; });
  const t0 = performance.now();
  function loop(now){
    raf = 0;
    const t = (now - t0) / 1000, idle = performance.now() - lastMove > 1200;
    let busy = false;
    for (const g of groups){
      if (!g.vis) continue;
      if (dirty || !g.rects) g.rects = g.letters.map(l => l.el.getBoundingClientRect());
      g.letters.forEach((l, k) => {
        const r = g.rects[k], d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py);
        const target = Math.max(0, 1 - d / 270);
        l.inf += (target - l.inf) * .13;
        if (idle){
          if (l.inf < .02){ setBase(l); return; }
          busy = true;
          return;
        }
        busy = true;
        const e = l.inf * l.inf * (3 - 2 * l.inf);
        const wave = (Math.sin(t * 1.15 + l.i * .62) + 1) / 2;
        const w = Math.round(lerp(310 + wave * 110, 820, e));
        const key = String(w);
        if (l.key !== key){ l.key = key; l.el.style.fontVariationSettings = `'wght' ${w}`; }
      });
    }
    dirty = false;
    if (busy) raf = requestAnimationFrame(loop);
  }
  kick();
}

/* =====================================================================
   SCROLL — progress, hero defocus, statement highlight, active section
   ===================================================================== */
function scrollInit(){
  const progress = $('#progress'), heroWrap = $('#heroWrap'), st = $('#statement');
  if (st){
    const text = st.textContent.trim().replace(/\s+/g, ' ');
    st.setAttribute('aria-label', text);
    st.innerHTML = text.split(' ').map(w => `<span class="w" aria-hidden="true">${esc(w)}</span>`).join(' ');
  }
  const words = st ? $$('.w', st) : [];
  const lite = LOWPOWER || !finePointer;
  let heroBlur = -1;
  /* Cached panel list: re-querying every scroll forces a style recalc. */
  let panelCache = null;
  window.__invalidatePanels = () => { panelCache = null; };
  function onScroll(){
    sweepReveal();
    const y = scrollY, vh = innerHeight, max = root.scrollHeight - vh;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1).toFixed(4) : 0})`;
    /* sticky cards: one read pass, then one write pass (no layout thrash) */
    if (!reduced){
      const ps = panelCache || (panelCache = $$('.fpanel'));
      if (ps.length > 1){
        const geo = [];
        for (let i = 0; i < ps.length; i++){
          const r = ps[i].getBoundingClientRect();
          geo.push(r.top, r.height);
        }
        for (let i = 0; i < ps.length - 1; i++){
          const aTop = geo[i * 2], aH = geo[i * 2 + 1], bTop = geo[(i + 1) * 2];
          const t = clamp(aH > 0 ? (aTop + aH - bTop) / (aH * .9) : 0, 0, 1);
          ps[i].style.setProperty('--s', (1 - t * .065).toFixed(4));
          /* Keep the stacked card readable: it may settle slightly darker than the
             one above it, never enough to hide its own text or image. */
          ps[i].style.setProperty('--dim', (t * .16).toFixed(3));
        }
      }
    }
    if (!reduced && heroWrap && y < vh * 1.2){
      const k = clamp(y / (vh * .75), 0, 1);
      heroWrap.style.opacity = Math.max(0, 1 - k * 1.05).toFixed(3);
      if (!lite){
        const bl = k > .04 ? Math.round(k * 12) : 0;
        if (bl !== heroBlur){ heroBlur = bl; heroWrap.style.filter = bl ? `blur(${bl}px)` : ''; }
        heroWrap.style.transform = `translate3d(0,${(y * .14).toFixed(1)}px,0)`;
      }
    }
    if (st && !reduced){
      const r = st.getBoundingClientRect();
      const p = clamp((vh * .82 - r.top) / (r.height + vh * .3), 0, 1);
      words.forEach((w, i) => {
        const t = clamp(p * words.length * 1.18 - i, 0, 1);
        const tq = Math.round(t * 12) / 12;
        if (w._t !== tq){
          w._t = tq;
          w.style.opacity = (.16 + .84 * tq).toFixed(2);
          if (!lite) w.style.filter = tq < 1 ? `blur(${((1 - tq) * 2.6).toFixed(1)}px)` : '';
        }
      });
    }
  }
  let ticking = false;
  const req = () => { root.classList.add('no-hover'); if (!ticking){ ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); onScroll();
  addEventListener('pointermove', () => root.classList.remove('no-hover'), { passive: true });

  const links = $$('#navLinks a'), ind = $('#navInd'); let active = null;
  function moveInd(a){
    if (!ind) return;
    if (!a){ ind.style.opacity = 0; return; }
    ind.style.opacity = 1; ind.style.width = a.offsetWidth + 'px';
    ind.style.transform = `translateX(${a.offsetLeft}px)`;
  }
  function setActive(id){
    active = links.find(a => a.getAttribute('href') === '#' + id) || null;
    links.forEach(a => a.removeAttribute('aria-current'));
    if (active) active.setAttribute('aria-current', 'true');
    moveInd(active);
  }
  links.forEach(a => {
    a.addEventListener('pointerenter', () => moveInd(a));
    a.addEventListener('focus', () => moveInd(a));
    a.addEventListener('pointerleave', () => moveInd(active));
    a.addEventListener('blur', () => moveInd(active));
  });
  addEventListener('resize', () => moveInd(active));
  const so = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) setActive(en.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
  ['profile', 'work', 'projects', 'stack', 'contact'].forEach(id => { const el = document.getElementById(id); if (el) so.observe(el); });
  const top = $('#top');
  if (top) new IntersectionObserver(es => { if (es[0].isIntersecting) setActive(null); }, { rootMargin: '-40% 0px -40% 0px' }).observe(top);
}

/* =====================================================================
   MENU (mobile)
   ===================================================================== */
function menuInit(){
  const btn = $('#menuBtn'), menu = $('#menu');
  if (!btn || !menu) return;
  let lockY = 0;
  const isOpen = () => root.classList.contains('menu-open');
  const set = open => {
    if (open === isOpen()) return;
    if (open){
      lockY = scrollY;
      document.body.style.top = `-${lockY}px`;
      document.body.classList.add('is-locked');
    } else {
      document.body.classList.remove('is-locked');
      document.body.style.top = '';
      const y = lockY; root.style.scrollBehavior = 'auto'; scrollTo(0, y); root.style.scrollBehavior = '';
    }
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
  };
  menu.setAttribute('aria-hidden', 'true');
  btn.addEventListener('click', () => set(!isOpen()));
  menu.addEventListener('click', e => { if (e.target === menu) set(false); });
  $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  addEventListener('resize', () => { if (innerWidth > 760) set(false); });
}

/* =====================================================================
   STACK — skills wired to the projects that use them
   ===================================================================== */
let skillPicked = null, userPicked = false, mapAuto = null;

function renderMap(){
  const skillsBox = $('#skills'), usesBox = $('#uses');
  if (!skillsBox || !usesBox) return;
  const count = new Map();
  projects.forEach(p => (p.stack || []).forEach(s => count.set(s, (count.get(s) || 0) + 1)));
  const skills = [...count].sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 14);
  skillsBox.innerHTML = skills.map((s, i) =>
    `<button type="button" style="--i:${i}" data-skill="${esc(s)}" aria-pressed="false">${esc(s)}</button>`).join('');
  usesBox.innerHTML = projects.map(p =>
    `<button type="button" data-case="${esc(idOf(p))}" data-stack="${esc((p.stack || []).join('|'))}">${esc(p.title)}</button>`).join('');
  selectSkill(skills.includes(skillPicked) ? skillPicked : skills[0]);
}

function selectSkill(skill){
  if (!skill) return;
  skillPicked = skill;
  $$('#skills button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.skill === skill)));
  $$('#uses button').forEach(b => b.classList.toggle('on', b.dataset.stack.split('|').includes(skill)));
  setTimeout(drawWires, 420);
}

function drawWires(){
  const map = $('#map'), svg = $('#wires');
  if (!map || !svg) return;
  const chip = $('#skills button[aria-pressed="true"]');
  if (!chip || matchMedia('(max-width: 700px)').matches){ svg.innerHTML = ''; return; }
  const m = map.getBoundingClientRect(), a = chip.getBoundingClientRect();
  const x1 = a.right - m.left + 6, y1 = a.top + a.height / 2 - m.top;
  const paths = $$('#uses button.on').map((el, i) => {
    const b = el.getBoundingClientRect();
    const x2 = b.left - m.left - 6, y2 = b.top + b.height / 2 - m.top, mid = (x1 + x2) / 2;
    return `<path pathLength="1" style="animation-delay:${i * 45}ms" d="M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}"/>`;
  }).join('');
  svg.setAttribute('viewBox', `0 0 ${m.width} ${m.height}`);
  svg.innerHTML = `<defs><linearGradient id="prism" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${m.width}" y2="0">
    <stop offset=".15" stop-color="var(--s1)"/><stop offset=".42" stop-color="var(--s2)"/><stop offset=".62" stop-color="var(--s3)"/><stop offset=".82" stop-color="var(--s4)"/><stop offset="1" stop-color="var(--s5)"/></linearGradient></defs>${paths}`;
}

function stackMap(){
  const map = $('#map'); if (!map) return;
  map.addEventListener('click', e => {
    const chip = e.target.closest('#skills button');
    if (chip){ userPicked = true; selectSkill(chip.dataset.skill); return; }
  });
  addEventListener('resize', () => { clearTimeout(map._t); map._t = setTimeout(drawWires, 160); });
  if (document.fonts) document.fonts.ready.then(drawWires);

  if (reduced) return;
  new IntersectionObserver(([e]) => {
    clearInterval(mapAuto);
    if (!e.isIntersecting) return;
    drawWires();
    mapAuto = setInterval(() => {
      if (userPicked || openCaseId) return;
      const all = $$('#skills button').map(b => b.dataset.skill);
      if (!all.length) return;
      selectSkill(all[(all.indexOf(skillPicked) + 1) % all.length]);
    }, 2800);
  }, { threshold: .25 }).observe(map);
}

/* kept for the boot sequence; the old stack accordion is gone */
function panels(){}
function pills(){}

/* =====================================================================
   CONTACT / TOASTS / CLIPBOARD / CLOCK
   ===================================================================== */
function contact(){
  const btn = $('#copyEmail'), label = $('#copyLabel');
  if (btn) btn.addEventListener('click', async () => {
    const email = btn.dataset.email || (C.person && C.person.email) || '';
    const ok = await copyText(email);
    if (label) label.textContent = ok ? 'Copied' : 'Press Ctrl C';
    toast(ok ? 'Email copied to clipboard' : 'Copy is blocked here — select the address instead');
    setTimeout(() => { if (label) label.textContent = 'Copy email'; }, 1800);
  });
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
}

function toast(msg){
  const box = $('#toasts'); if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast glass';
  el.innerHTML = `${ICON.check}<span>${esc(msg)}</span>`;
  box.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  if (audioCtx && audioCtx.state === 'running') playSound('toast');
  setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 480); }, 2400);
}

/* =====================================================================
   SOUND — subtle Web Audio UI feedback, unlocked and heard on first click
   ===================================================================== */
let audioCtx = null, audioUnlocked = false, noiseBuf = null;
let soundMuted = store.get('sound') === 'off', lastTapAt = 0, firstTapDone = false;

function ensureAudio(){
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx){
    try { audioCtx = new AC(); } catch { return null; }
  }
  if (audioCtx.state === 'suspended'){
    try { audioCtx.resume().catch(() => {}); } catch {}
  }
  if (!audioUnlocked && audioCtx){
    try {
      const buf = audioCtx.createBuffer(1, 1, audioCtx.sampleRate);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.connect(audioCtx.destination);
      src.start(0);
      audioUnlocked = true;
    } catch {}
  }
  return audioCtx;
}

function getNoiseBuf(ctx){
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const len = Math.max(1, Math.floor(ctx.sampleRate * 0.04));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  noiseBuf = buf;
  return buf;
}

function tone(ctx, { type = 'sine', f0 = 520, f1 = 300, dur = 0.055, gain = 0.1, delay = 0 }){
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t0);
  if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseClick(ctx, { freq = 1800, q = 2.4, dur = 0.022, gain = 0.075, delay = 0 }){
  const t0 = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuf(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(freq, t0);
  bp.Q.setValueAtTime(q, t0);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(bp);
  bp.connect(g);
  g.connect(ctx.destination);
  src.start(t0);
  src.stop(t0 + dur + 0.01);
}

function synthSound(ctx, kind){
  if (kind === 'primary'){
    noiseClick(ctx, { freq: 1350, q: 2.2, dur: 0.026, gain: 0.08 });
    tone(ctx, { type: 'sine', f0: 460, f1: 240, dur: 0.075, gain: 0.12 });
    tone(ctx, { type: 'triangle', f0: 920, f1: 520, dur: 0.04, gain: 0.035 });
  } else if (kind === 'soft'){
    tone(ctx, { type: 'sine', f0: 580, f1: 390, dur: 0.048, gain: 0.08 });
  } else if (kind === 'themeLight'){
    tone(ctx, { type: 'sine', f0: 523.25, f1: 523.25, dur: 0.08, gain: 0.08 });
    tone(ctx, { type: 'sine', f0: 783.99, f1: 783.99, dur: 0.12, gain: 0.09, delay: 0.045 });
  } else if (kind === 'themeDark'){
    tone(ctx, { type: 'sine', f0: 659.25, f1: 659.25, dur: 0.08, gain: 0.08 });
    tone(ctx, { type: 'sine', f0: 440, f1: 440, dur: 0.12, gain: 0.09, delay: 0.045 });
  } else if (kind === 'open'){
    noiseClick(ctx, { freq: 2100, q: 2.6, dur: 0.02, gain: 0.05 });
    tone(ctx, { type: 'sine', f0: 440, f1: 660, dur: 0.095, gain: 0.09 });
    tone(ctx, { type: 'triangle', f0: 880, f1: 1046.5, dur: 0.06, gain: 0.035, delay: 0.03 });
  } else if (kind === 'close'){
    tone(ctx, { type: 'sine', f0: 560, f1: 360, dur: 0.075, gain: 0.085 });
  } else if (kind === 'toast'){
    tone(ctx, { type: 'sine', f0: 659.25, f1: 659.25, dur: 0.06, gain: 0.075 });
    tone(ctx, { type: 'sine', f0: 880, f1: 880, dur: 0.09, gain: 0.085, delay: 0.055 });
  } else if (kind === 'hover'){
    tone(ctx, { type: 'sine', f0: 1180, f1: 960, dur: 0.022, gain: 0.028 });
  } else {
    noiseClick(ctx, { freq: 1900, q: 2.4, dur: 0.02, gain: 0.07 });
    tone(ctx, { type: 'sine', f0: 640, f1: 340, dur: 0.055, gain: 0.1 });
  }
}

function playSound(kind = 'tap', force = false){
  if (soundMuted && !force) return false;
  const ctx = ensureAudio();
  if (!ctx) return false;
  const fire = () => {
    if (soundMuted && !force) return;
    try { synthSound(ctx, kind); } catch {}
  };
  if (ctx.state === 'running'){
    fire();
    return true;
  }
  try {
    ctx.resume().then(() => {
      if (ctx.state === 'running') fire();
    }).catch(() => {});
  } catch {}
  return true;
}

function syncSoundBtn(){
  const btn = $('#soundBtn'); if (!btn) return;
  const on = !soundMuted;
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.setAttribute('aria-label', on ? 'Mute sound' : 'Turn sound on');
  btn.title = on ? 'Sound on' : 'Sound off';
}

function soundInit(){
  syncSoundBtn();
  const btn = $('#soundBtn');
  if (btn) btn.addEventListener('click', () => {
    soundMuted = !soundMuted;
    store.set('sound', soundMuted ? 'off' : 'on');
    syncSoundBtn();
    if (!soundMuted) playSound('toast', true);
  });

  const INTERACTIVE = 'a,button,[role="tab"],[role="button"],.fshot,.repo__case,.chip,.social';
  const DEDICATED = '#soundBtn,#themeBtn,[data-case],#paletteBtn';

  const onGesture = (target, fromPointer) => {
    const isInteractive = target && target.closest && target.closest(INTERACTIVE);
    const isDedicated = target && target.closest && target.closest(DEDICATED);
    const now = performance.now();
    if (isDedicated){
      ensureAudio();
      firstTapDone = true;
      lastTapAt = now;
      return;
    }
    if (!fromPointer && now - lastTapAt < 260) return;
    if (isInteractive){
      const primary = !!target.closest('.btn--solid,.social,.case__tab');
      playSound(primary ? 'primary' : 'tap');
      firstTapDone = true;
      lastTapAt = now;
    } else if (!firstTapDone){
      playSound('soft');
      firstTapDone = true;
      lastTapAt = now;
    }
  };

  document.addEventListener('pointerdown', e => {
    if (e.button != null && e.button !== 0 && e.pointerType === 'mouse') return;
    onGesture(e.target, true);
  }, { capture: true, passive: true });
  document.addEventListener('click', e => onGesture(e.target, false), { capture: true, passive: true });
  document.addEventListener('keydown', () => { ensureAudio(); }, { capture: true, passive: true });

  if (finePointer){
    let lastHover = null;
    document.addEventListener('pointerover', e => {
      if (soundMuted || !audioCtx || audioCtx.state !== 'running') return;
      const el = e.target && e.target.closest && e.target.closest('a,button,[role="tab"],.chip,.fshot,.social');
      if (!el || el === lastHover) return;
      lastHover = el;
      playSound('hover');
    }, { passive: true });
  }
}
async function copyText(text){
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} ta.remove();
    return ok;
  }
}

function clock(){
  const k = $('#paletteKbd');
  if (k && !/mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)) k.textContent = 'Ctrl K';
  const el = $('#clockText'); if (!el) return;
  const fmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
  const tick = () => { el.textContent = fmt.format(new Date()) + ' IST'; };
  tick(); setInterval(tick, 15000);
}

/* =====================================================================
   COMMAND PALETTE — ⌘K / Ctrl K
   ===================================================================== */
const paletteEl = $('#palette'), paletteInput = $('#paletteInput'), paletteList = $('#paletteList');
let paletteOpen = false, paletteSel = 0, paletteResults = [];

function paletteItems(){
  const items = [];
  [['profile','Profile','Who I am'],['work','Work','Selected work'],['projects','Projects','Live from GitHub'],['stack','Stack','What I work with'],['contact','Contact','Say hello']]
    .forEach(([id, t, s]) => items.push({ kind:'Section', icon:ICON.hash, title:t, sub:s, run:() => { location.hash = '#' + id; } }));
  projects.forEach(p => items.push({ kind: p.featured ? 'Featured' : 'Project', icon:ICON.box, title:p.title, sub:p.tagline || '', run:() => openCase(idOf(p)) }));
  const links = (C.person && C.person.links) || {};
  Object.entries(links).forEach(([name, url]) => items.push({ kind:'Link', icon:ICON.arrow, title:name, sub:String(url).replace(/^https?:\/\//, ''), run:() => window.open(url, '_blank', 'noopener') }));
  items.push({ kind:'Action', icon:ICON.mail, title:'Copy email', sub:(C.person && C.person.email) || '', run:() => copyText((C.person && C.person.email) || '').then(ok => toast(ok ? 'Email copied to clipboard' : 'Copy failed')) });
  items.push({ kind:'Action', icon:ICON.sun, title:'Toggle theme', sub:'Switch between black and white', run:() => { const b = $('#themeBtn'); if (b) b.click(); } });
  items.push({ kind:'Action', icon:ICON.sound, title:'Toggle sound', sub:'Turn interface sound on or off', run:() => { const b = $('#soundBtn'); if (b) b.click(); } });
  items.push({ kind:'Action', icon:ICON.refresh, title:'Refresh GitHub data', sub:'Force a fresh pull from the API', run:() => { const b = $('#refresh'); if (b) b.click(); } });
  items.push({ kind:'Action', icon:ICON.check, title:'Back to top', sub:'Return to the hero', run:() => { location.hash = '#top'; } });
  return items;
}
let PALETTE_ITEMS = [];
function renderPalette(){
  const q = paletteInput.value.trim().toLowerCase();
  paletteResults = PALETTE_ITEMS.filter(it => !q || (it.title + ' ' + it.sub + ' ' + it.kind).toLowerCase().includes(q));
  if (paletteSel >= paletteResults.length) paletteSel = 0;
  if (!paletteResults.length){
    paletteList.innerHTML = `<li class="palette__empty">Nothing matches “${esc(q)}”</li>`;
    return;
  }
  paletteList.innerHTML = paletteResults.map((it, i) => `
    <li role="option" aria-selected="${i === paletteSel}"><button type="button" data-i="${i}" aria-selected="${i === paletteSel}">
      <span class="ic">${it.icon}</span><span class="tx"><b>${esc(it.title)}</b><span>${esc(it.sub)}</span></span><span class="kind">${esc(it.kind)}</span>
    </button></li>`).join('');
  const sel = paletteList.querySelector('button[aria-selected="true"]');
  if (sel && sel.scrollIntoView) sel.scrollIntoView({ block:'nearest' });
}
function openPalette(){
  paletteOpen = true;
  paletteEl.classList.add('is-open'); paletteEl.setAttribute('aria-hidden', 'false');
  playSound('open');
  paletteInput.value = ''; paletteSel = 0;
  PALETTE_ITEMS = paletteItems();
  renderPalette();
  setTimeout(() => paletteInput.focus(), 60);
}
function closePalette(){
  if (!paletteOpen) return;
  paletteOpen = false;
  paletteEl.classList.remove('is-open'); paletteEl.setAttribute('aria-hidden', 'true');
  playSound('close');
}
function paletteRun(i){
  const it = paletteResults[i]; if (!it) return;
  closePalette(); it.run();
}
function palette(){
  if (!paletteEl) return;
  const btn = $('#paletteBtn');
  if (btn) btn.addEventListener('click', () => paletteOpen ? closePalette() : openPalette());
  paletteEl.addEventListener('click', e => {
    if (e.target.closest('[data-close]')){ closePalette(); return; }
    const b = e.target.closest('button[data-i]');
    if (b) paletteRun(+b.dataset.i);
  });
  paletteInput.addEventListener('input', () => { paletteSel = 0; renderPalette(); });
  addEventListener('keydown', e => {
    const meta = e.metaKey || e.ctrlKey;
    if (meta && (e.key === 'k' || e.key === 'K')){ e.preventDefault(); paletteOpen ? closePalette() : openPalette(); return; }
    if (!paletteOpen) return;
    if (e.key === 'Escape'){ closePalette(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){
      e.preventDefault();
      if (paletteResults.length){ paletteSel = (paletteSel + (e.key === 'ArrowDown' ? 1 : -1) + paletteResults.length) % paletteResults.length; renderPalette(); }
      return;
    }
    if (e.key === 'Enter'){ e.preventDefault(); paletteRun(paletteSel); }
  });
}

/* =====================================================================
   BAND — steady marquee, CSS-driven, no JS needed
   ===================================================================== */

/* =====================================================================
   BOOT
   ===================================================================== */
function wireChrome(){
  const refresh = $('#refresh');
  if (refresh) refresh.addEventListener('click', async e => {
    const btn = e.currentTarget;
    if (btn.classList.contains('is-spin')) return;
    btn.classList.add('is-spin');
    const txt = $('#syncText'); if (txt) txt.textContent = 'Syncing with GitHub';
    const [ok] = await Promise.all([refreshRepos({ force: true }), refreshEvents({ quiet: true }), refreshProfile(), sleep(800)]);
    btn.classList.remove('is-spin');
    if (!ok && Date.now() < rateBlockedUntil) toast('Still rate-limited — auto-retry is already set');
  });
  setInterval(() => {
    updateSync(current);
    $$('[data-time]').forEach(el => { el.textContent = 'Updated ' + ago(el.dataset.time); });
    $$('[data-ago]').forEach(el => { el.textContent = ago(el.dataset.ago); });
  }, 30000);
}

function boot(){
  buildModel();

  /* the copy that comes from content.js rather than the markup */
  const st = $('#statement');
  if (st && C.about) st.textContent = C.about;
  const lede = $('.hero__copy .lede');
  if (lede && C.person && C.person.name) { /* markup copy is intentional; leave it */ }
  const since = $('#statSince');
  if (since && C.person && C.person.since) since.textContent = C.person.since;
  const profSince = $('#profSince');
  if (profSince && C.person && C.person.since) profSince.textContent = C.person.since;
  const base = $('#profBase');
  if (base && C.person && C.person.location) base.textContent = C.person.location;
  const mail = $('#mail');
  if (mail && C.person && C.person.email){ mail.href = 'mailto:' + C.person.email; mail.textContent = C.person.email; }
  const copyBtn = $('#copyEmail');
  if (copyBtn && C.person && C.person.email) copyBtn.dataset.email = C.person.email;

  /* social buttons, from content.js rather than hardcoded markup */
  const socials = $('#contactLinks') || $('#socials');
  if (socials && C.person && C.person.links){
    const GLYPH = {
      GitHub: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
      Instagram: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>',
      X: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
      Telegram: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>'
    };
    const links = { ...C.person.links };
    socials.innerHTML = Object.entries(links).map(([name, url]) => {
      const key = String(name).toLowerCase();
      return `<a class="social" data-kind="${esc(key)}" href="${esc(/^(tel|mailto):/.test(url) ? url : safe(url))}"${/^(tel|mailto):/.test(url) ? '' : ' target="_blank" rel="noopener"'} data-magnet>${GLYPH[name] || ICON.arrow}<span>${esc(name)}</span></a>`;
    }).join('');
    magnets();
  }

  renderFeatures();
  renderMap();
  renderTicker();
  renderBands();
  pingAllLive();
  render({ repos, source: DATA.generatedAt ? 'data' : 'loading', at: DATA.generatedAt ? Date.parse(DATA.generatedAt) : null });

  themeInit(); readDot();
  soundInit();
  revealInit();
  scrollInit();
  menuInit();
  contact();
  glassFX();
  magnets();
  cursor();
  reactiveType();
  stackMap();
  startTicker();
  startBands();
  clock();
  palette();
  caseStudies();
  wireChrome();
  layoutPanels();
  addEventListener('resize', () => { clearTimeout(boot._lp); boot._lp = setTimeout(layoutPanels, 180); });
  document.fonts && document.fonts.ready.then(layoutPanels);

  const dataPromise = Promise.allSettled([bootRepos(), bootActivity(), refreshProfile()]);
  runLoader(dataPromise);
  setInterval(() => { if (!document.hidden){ refreshRepos(); refreshEvents(); } }, CONFIG.autoRefreshMinutes * 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden){ refreshRepos(); refreshEvents(); } });
  /* safety net: never leave the page hidden behind the loader */
  setTimeout(() => {
    root.classList.add('is-ready'); root.classList.remove('is-loading');
    const n = $('.name'); if (n) n.classList.add('in');
    const l = $('#loader'); if (l) l.remove();
    entered();
  }, 12000);
}

/* =====================================================================
   FEATURED PANELS — sticky stacking cards (Sonnet motion, old content)
   ===================================================================== */
function layoutPanels(){
  const box = $('#featured'); if (!box) return;
  const panels = $$('.fpanel', box);
  if (!panels.length) return;
  const small = matchMedia('(max-width: 700px)').matches;
  const reserve = small ? 84 : 20;
  panels.forEach((el, i) => {
    const base = (small ? 12 : 92) + i * (small ? 8 : 14);
    el.style.setProperty('--top', Math.min(base, innerHeight - el.offsetHeight - reserve) + 'px');
  });
  box.classList.toggle('flow', panels.some(el => el.offsetHeight > innerHeight - reserve));
  if (window.__invalidatePanels) window.__invalidatePanels();
}

/* =====================================================================
   ARCHIVE STRIP — the arrow-link ticker under Selected work
   ===================================================================== */
function renderTicker(){
  const track = $('#ticker'); if (!track) return;
  const items = projects.filter(p => p.data)
    .sort((a, b) => String(b.data.pushed_at).localeCompare(String(a.data.pushed_at)))
    .slice(0, 9);
  const html = hidden => items.map(p =>
    `<button type="button" data-case="${esc(idOf(p))}"${hidden ? ' tabindex="-1" aria-hidden="true"' : ''}><b>${esc(p.title)}</b><span>updated ${esc(ago(p.data.pushed_at))}</span></button>`).join('');
  track.innerHTML = html(false) + html(true);
}
let tickerRaf = 0;
function startTicker(){
  const track = $('#ticker'); if (!track) return;
  if (matchMedia('(max-width: 700px)').matches){ track.style.transform = ''; return; }
  let x = 0, last = 0, visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(track);
  const loop = t => {
    tickerRaf = requestAnimationFrame(loop);
    if (!visible || document.hidden || reduced) { last = t; return; }
    const dt = last ? Math.min(64, t - last) : 16;
    x += .055 * dt;
    const w = track.scrollWidth / 2;
    if (w > 0) track.style.transform = `translateX(${-(x % w).toFixed(1)}px)`;
    last = t;
  };
  if (!tickerRaf) tickerRaf = requestAnimationFrame(loop);
}

/* =====================================================================
   MOVING TYPE — two giant slanted rows, filled + outline, drifting
   ===================================================================== */
function renderBands(){
  const rows = $$('.bands .band-row > div');
  if (!rows.length) return;
  const filled = projects.length
    ? projects.map(p => p.title)
    : ['cfnkurties.in', 'AeroLink', 'ClipBlitz', 'MYRAA', 'MittiCloud'];
  const outline = ['AI tools', 'Self-hosted', 'ESP32 firmware', 'Video editing', 'Web interfaces', 'Python tools'];
  [filled, outline].forEach((list, i) => {
    const el = rows[i]; if (!el) return;
    const one = list.map(t => `<span>${esc(t)}</span>`).join('');
    el.innerHTML = one + one + one;
  });
}

let bandRaf = 0;
function startBands(){
  const box = $('.bands'); if (!box) return;
  if (reduced){ return; }
  let visible = false, x = 0, lastY = scrollY, vel = 0, raf = 0;
  const bands = $$('.band-row', box);
  const tick = () => {
    raf = 0;
    if (!visible || document.hidden) return;
    vel = lerp(vel, scrollY - lastY, .08); lastY = scrollY;
    x += .7 + Math.abs(vel) * .5;
    bands.forEach(b => {
      const el = b.firstElementChild, w = el.scrollWidth / 3;
      if (!w) return;
      const off = x % w;
      el.style.transform = `translate3d(${(+b.dataset.dir < 0 ? -off : off - w).toFixed(1)}px,0,0) skewX(${clamp(-vel * .3, -9, 9).toFixed(2)}deg)`;
    });
    raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    const was = visible; visible = e.isIntersecting;
    if (visible && !was){ lastY = scrollY; if (!raf) raf = requestAnimationFrame(tick); }
  }, { rootMargin: '150px' }).observe(box);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
