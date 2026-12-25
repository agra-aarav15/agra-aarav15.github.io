(() => {
'use strict';

const C = window.PORTFOLIO_CONTENT;
const DATA = window.PORTFOLIO_DATA || { repos: [] };
const IMG = window.PORTFOLIO_IMAGES || {};
const PREVIEW = !!window.PORTFOLIO_PREVIEW;   // the single-file preview has no network

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safe = u => /^https:\/\//i.test(u || '') ? u : '#';
const store = {
  get(k, maxAge) { try { const v = JSON.parse(localStorage.getItem(k)); return v && Date.now() - v.t < maxAge ? v.d : null; } catch { return null; } },
  set(k, d) { try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch {} }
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

const ICON = {
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
  out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>',
  hash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 7 20M17 4l-2 16M4 9h16M3 15h16"/></svg>',
  box: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>'
};

/* ================================================================
   1. Model: your words (content.js) + GitHub facts (data.js)
================================================================ */
let repos = DATA.repos.slice();
let projects = [];

const idOf = p => p.repo || p.id;
const find = id => projects.find(p => idOf(p).toLowerCase() === String(id).toLowerCase());
const pretty = n => n.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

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
  const used = new Set(C.hide.map(h => h.toLowerCase()));
  const mine = [];
  for (const c of C.projects) {
    if (!c.repo) { mine.push({ ...c, data: null }); continue; }
    used.add(c.repo.toLowerCase());
    const data = byName.get(c.repo.toLowerCase()) || null;
    if (!data && repos.length) continue;            // deleted or made private
    mine.push({ ...c, data, status: c.status || (data && data.archived ? 'Archived' : null) });
  }
  const fresh = repos
    .filter(r => !used.has(r.name.toLowerCase()) && !r.fork)
    .sort((a, b) => String(b.pushed_at).localeCompare(a.pushed_at))
    .map(r => {
      const intro = r.description || firstParagraph(r.readme) || 'A new project on GitHub.';
      return {
        repo: r.name, title: pretty(r.name), tagline: intro, summary: firstParagraph(r.readme) || intro,
        stack: r.language ? [r.language] : [], cats: guessCategories(r), points: [], data: r,
        status: r.archived ? 'Archived' : (Date.now() - new Date(r.created_at) < 30 * 864e5 ? 'New' : null)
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
  const n = a.name.toLowerCase();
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
  ? `https://github.com/${C.owner}/${encodeURIComponent(p.data.name)}/archive/refs/heads/${encodeURI(p.data.default_branch || 'main')}.zip`
  : null;

const size = n => !n ? '' : n >= 1048576 ? `${(n / 1048576).toFixed(n < 10485760 ? 1 : 0)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;

const dl = (url, name, bytes) =>
  `href="${esc(safe(url))}" data-dl="${esc(name)}" data-size="${size(bytes)}"${PREVIEW ? ' target="_blank" rel="noopener"' : ''}`;

function primary(p) {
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
  return p.live ? { kind: 'live', url: p.live.url, label: p.live.label } : { kind: 'none' };
}

/* ---------- small helpers ---------- */
const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function ago(iso) {
  if (!iso) return '';
  const s = (new Date(iso) - Date.now()) / 1000;
  for (const [unit, sec] of [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]])
    if (Math.abs(s) >= sec) return rtf.format(Math.round(s / sec), unit);
  return 'just now';
}

function imageOf(p) {
  if (p.image) return IMG[p.image] || `assets/img/${p.image}.webp`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="#0d0d0d"/><circle cx="118" cy="26" r="52" fill="#fff" opacity=".07"/><text x="80" y="68" font-family="sans-serif" font-size="52" font-weight="800" text-anchor="middle" fill="#fff">${esc(p.title[0])}</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ================================================================
   2. Rendering
================================================================ */
function actionButtons(p) {
  const a = primary(p), id = esc(idOf(p));
  let main = '';
  if (a.kind === 'file' || a.kind === 'source') main = `<a class="btn solid magnetic" ${dl(a.url, a.name, a.size)}>${ICON.down}${esc(a.label)}</a>`;
  else if (a.kind === 'sheet') main = `<button class="btn solid magnetic" type="button" data-open="${id}" data-tab="download">${ICON.down}${esc(a.label)}</button>`;
  else if (a.kind === 'live') main = `<a class="btn solid magnetic" href="${esc(safe(a.url))}" target="_blank" rel="noopener">${ICON.out}${esc(a.label)}</a>`;
  return `${main}<button class="btn glass magnetic" type="button" data-open="${id}">Read more</button>`;
}

/* Old layout: big alternating feature cards, then a grid of smaller work. */
function renderFeatures() {
  const list = projects.filter(p => p.featured);
  $('#features').innerHTML = list.map((p, i) => {
    const d = p.data;
    const year = d && d.created_at ? new Date(d.created_at).getFullYear() : '2026';
    const meta = [year, ...(p.cats || []).slice(0, 2)].filter(Boolean).join(' · ');
    const lang = p.lang || (d && d.language) || (p.stack && p.stack[0]) || '';
    const tags = [...new Set([lang, ...(p.stack || [])].filter(Boolean))];
    return `
    <article class="feature glass${i % 2 ? ' feature--flip' : ''}" data-id="${esc(idOf(p))}">
      <div class="feature__body">
        <div>
          <div class="feature__meta"><i></i><span>${esc(meta)}</span>${p.status ? `<span class="badge">${esc(p.status)}</span>` : ''}</div>
          <h3>${esc(p.title)}</h3>
          <p class="feature__tag">${esc(p.tagline)}</p>
          <p class="feature__sum">${esc(p.summary)}</p>
          <ul class="tags">${tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
        <div class="feature__acts">${actionButtons(p)}</div>
      </div>
      <div class="feature__visual">
        <figure class="shot"><img src="${imageOf(p)}" alt="${esc(p.title)} preview" loading="${i < 2 ? 'eager' : 'lazy'}" width="1100" height="687"></figure>
      </div>
    </article>`;
  }).join('');
}

function renderMinis() {
  const list = projects.filter(p => !p.featured);
  $('#minis').innerHTML = list.map(p => {
    const lang = p.lang || (p.data && p.data.language) || (p.stack && p.stack[0]) || '';
    return `
    <button class="mini glass magnetic" type="button" data-open="${esc(idOf(p))}">
      <span class="mini__img"><img src="${imageOf(p)}" alt="" loading="lazy"><span class="mini__tag">${esc((p.cats || ['Work'])[0])}${lang ? ` · ${esc(lang)}` : ''}</span></span>
      <span class="mini__body">
        <span class="mini__name">${esc(p.title)}</span>
        <span class="mini__line">${esc(p.tagline)}</span>
        ${p.status ? `<span class="mini__meta"><span class="badge">${esc(p.status)}</span></span>` : ''}
        <span class="mini__case">Read more <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></span>
      </span>
    </button>`;
  }).join('');
}

function rowButton(p) {
  const a = primary(p), id = esc(idOf(p)), t = esc(p.title);
  if (a.kind === 'file' || a.kind === 'source') {
    const what = `${a.label}${a.size ? ', ' + size(a.size) : ''}`;
    return `<a class="dl icon-btn glass" ${dl(a.url, a.name, a.size)} aria-label="${t}: ${esc(what)}" title="${esc(what)}">${ICON.down}</a>`;
  }
  if (a.kind === 'sheet') return `<button class="dl icon-btn glass" type="button" data-open="${id}" data-tab="download" aria-label="${t}: get firmware" title="Get firmware">${ICON.down}</button>`;
  if (a.kind === 'live') return `<a class="dl icon-btn glass" href="${esc(safe(a.url))}" target="_blank" rel="noopener" aria-label="${t}: ${esc(a.label)}" title="${esc(a.label)}">${ICON.out}</a>`;
  return '';
}

function renderList() {
  $('#list').innerHTML = projects.map(p => `
    <li class="row" data-id="${esc(idOf(p))}">
      <button class="row-main" type="button" data-open="${esc(idOf(p))}">
        <img class="thumb" src="${imageOf(p)}" alt="" loading="lazy">
        <span class="name">${esc(p.title)}${p.status ? `<span class="badge">${esc(p.status)}</span>` : ''}</span>
        <span class="line2">${esc(p.tagline)}</span>
        <span class="lang">${esc(p.lang || (p.data && p.data.language) || (p.stack && p.stack[0]) || '')}</span>
        <span class="when">${p.data ? esc(ago(p.data.pushed_at)) : ''}</span>
      </button>
      ${rowButton(p)}
    </li>`).join('');
}

function renderTicker() {
  const items = projects.filter(p => p.data)
    .sort((a, b) => String(b.data.pushed_at).localeCompare(a.data.pushed_at)).slice(0, 9);
  const html = hidden => items.map(p =>
    `<button type="button" data-open="${esc(idOf(p))}"${hidden ? ' tabindex="-1" aria-hidden="true"' : ''}><b>${esc(p.title)}</b><span>updated ${esc(ago(p.data.pushed_at))}</span></button>`).join('');
  $('#ticker').innerHTML = html(false) + html(true);
}

function stats() {
  return {
    projects: projects.length,
    files: projects.reduce((n, p) => n + filesOf(p).length, 0),
    languages: new Set(repos.map(r => r.language).filter(Boolean)).size
  };
}

let counted = false;
function renderNumbers() {
  const s = stats(), v = n => counted || reduced ? n : 0;
  $('#numbers').innerHTML = `So far that is <b data-n="${s.projects}">${v(s.projects)}</b> projects, <b data-n="${s.files}">${v(s.files)}</b> release files ready to download and <b data-n="${s.languages}">${v(s.languages)}</b> languages on GitHub, building since ${esc(C.person.since)}.`;
}

function renderBands() {
  const rows = [
    projects.map(p => p.title),
    ['AI tools', 'Self-hosted', 'ESP32 firmware', 'Video editing', 'Web interfaces', 'Python tools']
  ];
  $$('.band div').forEach((el, i) => {
    const one = rows[i].map(t => `<span>${esc(t)}</span>`).join('');
    el.innerHTML = one + one + one;
  });
}

function renderSynced() {
  const when = DATA.generatedAt;
  $('#synced').textContent = `${C.person.name}. ${when ? `Project data synced from GitHub ${ago(when)}.` : 'Projects come from GitHub.'}`;
}

/* Profile stats, the GitHub card and the hero live line, all from the synced data. */
function renderProfile() {
  const s = stats();
  const stars = repos.reduce((n, r) => n + (r.stars || 0), 0);
  const since = repos.reduce((y, r) => {
    const yr = r.created_at ? new Date(r.created_at).getFullYear() : 9999;
    return Math.min(y, yr);
  }, 9999);
  const set = (id, n) => {
    const el = $(id); if (!el) return;
    el.dataset.n = n; el.textContent = (counted || reduced) ? n : 0;
  };
  set('#statRepos', s.projects); set('#statStars', stars); set('#statLangs', s.languages);
  const sinceEl = $('#profSince'); if (sinceEl && since < 9999) sinceEl.textContent = since;
  const ps = $('#profStats');
  if (ps) ps.textContent = `${repos.length} public repo${repos.length === 1 ? '' : 's'} · ${stars} star${stars === 1 ? '' : 's'} · ${s.languages} languages`;
  const live = $('#liveLine');
  if (live) {
    const top = projects.filter(p => p.data).sort((a, b) => String(b.data.pushed_at).localeCompare(String(a.data.pushed_at)))[0];
    live.textContent = top ? `Latest on GitHub: pushed to ${top.title} · ${ago(top.data.pushed_at)}` : 'Live from GitHub';
  }
}

/* ---------- skill map ---------- */
let skillPicked = null, userPicked = false;
function renderMap() {
  const count = new Map();
  projects.forEach(p => (p.stack || []).forEach(s => count.set(s, (count.get(s) || 0) + 1)));
  const skills = [...count].sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 14);
  $('#skills').innerHTML = skills.map((s, i) =>
    `<button class="glass" type="button" style="--i:${i}" data-skill="${esc(s)}" aria-pressed="false">${esc(s)}</button>`).join('');
  $('#uses').innerHTML = projects.map(p =>
    `<button type="button" data-open="${esc(idOf(p))}" data-stack="${esc((p.stack || []).join('|'))}">${esc(p.title)}</button>`).join('');
  selectSkill(skills.includes(skillPicked) ? skillPicked : skills[0]);
}

function selectSkill(skill) {
  if (!skill) return;
  skillPicked = skill;
  $$('#skills button').forEach(b => b.setAttribute('aria-pressed', b.dataset.skill === skill));
  $$('#uses button').forEach(b => b.classList.toggle('on', b.dataset.stack.split('|').includes(skill)));
  setTimeout(drawWires, 460);            // wait for the names to finish sliding
}

function drawWires() {
  const map = $('#map'), svg = $('#wires'), chip = $('#skills button[aria-pressed=true]');
  if (!chip || matchMedia('(max-width: 700px)').matches) { svg.innerHTML = ''; return; }
  const m = map.getBoundingClientRect(), a = chip.getBoundingClientRect();
  const x1 = a.right - m.left, y1 = a.top + a.height / 2 - m.top;
  const paths = $$('#uses button.on').map((el, i) => {
    const b = el.getBoundingClientRect();
    const x2 = b.left - m.left + 4, y2 = b.top + b.height / 2 - m.top, mid = (x1 + x2) / 2;
    return `<path pathLength="1" style="animation-delay:${i * 50}ms" d="M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}"/>`;
  }).join('');
  svg.innerHTML = `<defs><linearGradient id="prism" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${m.width}" y2="0">
    <stop offset=".2" stop-color="var(--s1)"/><stop offset=".45" stop-color="var(--s2)"/><stop offset=".62" stop-color="var(--s3)"/><stop offset=".8" stop-color="var(--s4)"/></linearGradient></defs>${paths}`;
}

function renderAll() {
  renderFeatures(); renderMinis(); renderList(); renderTicker(); renderNumbers(); renderProfile(); renderMap(); renderBands();
  applyFilter(false); onScroll();
}

/* ================================================================
   3. Explorer: filter, search, list/grid with smooth re-ordering
================================================================ */
let filter = 'All', query = '';

function matches(p) {
  if (filter !== 'All' && !(p.cats || []).includes(filter)) return false;
  if (!query) return true;
  const hay = [p.title, p.tagline, p.summary, p.data && p.data.language, ...(p.stack || [])].join(' ').toLowerCase();
  return query.split(/\s+/).every(w => hay.includes(w));
}

function flip(change) {
  const rows = $$('#list .row');
  const first = new Map(rows.map(r => [r, r.hidden ? null : r.getBoundingClientRect()]));
  change(rows);
  if (reduced) return;
  let entering = 0;
  rows.forEach(r => {
    if (r.hidden) return;
    const a = first.get(r), b = r.getBoundingClientRect();
    if (!a) {
      r.animate([{ opacity: 0, transform: 'translateY(22px) scale(.97)' }, { opacity: 1, transform: 'none' }],
        { duration: 480, delay: Math.min(entering++, 8) * 35, easing: 'cubic-bezier(.2,.8,.1,1)', fill: 'backwards' });
    } else if (a.left !== b.left || a.top !== b.top) {
      r.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }],
        { duration: 520, easing: 'cubic-bezier(.2,.8,.1,1)' });
    }
  });
}

function applyFilter(animate = true) {
  const work = rows => {
    let shown = 0;
    rows.forEach(r => { const p = find(r.dataset.id); r.hidden = !(p && matches(p)); if (!r.hidden) shown++; });
    $('#empty').hidden = shown > 0;
  };
  animate ? flip(work) : work($$('#list .row'));
}

function moveIndicator(indicator, target) {
  if (!target) { indicator.style.opacity = 0; return; }
  indicator.style.opacity = 1;
  indicator.style.width = target.offsetWidth + 'px';
  indicator.style.height = target.offsetHeight + 'px';
  indicator.style.top = '0';
  indicator.style.bottom = 'auto';
  indicator.style.transform = `translate(${target.offsetLeft}px,${target.offsetTop}px)`;
}
const syncFilterPill = () => moveIndicator($('#filters .indicator'), $('#filters button[aria-pressed=true]'));

function setFilter(f) {
  filter = f;
  $$('#filters button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f));
  syncFilterPill(); applyFilter();
}

/* ================================================================
   4. Project sheet
================================================================ */
let current = null, lastFocus = null;
const sheet = $('#sheet');
const behind = () => [$('main'), $('.nav'), $('body > footer')];

function openSheet(id, tab = 'overview', push = true) {
  const p = find(id);
  if (!p) return;
  if (!sheet.classList.contains('open')) lastFocus = document.activeElement;
  current = { id: idOf(p), tab, board: null };
  renderSheet();
  $('#sheet-body').scrollTop = 0;               // each project opens at its top
  sheet.classList.add('open');
  sheet.setAttribute('aria-hidden', 'false');
  document.body.classList.add('locked');
  behind().forEach(el => el.inert = true);
  $('#peek').classList.remove('show');
  if (push) try { history.pushState({ sheet: current.id }, '', '#p/' + encodeURIComponent(current.id)); } catch {}
  setTimeout(() => $('.sheet').focus({ preventScroll: true }), 40);
  refreshOne(current.id);
}

function closeSheet(fromHistory) {
  if (!sheet.classList.contains('open')) return;
  sheet.classList.remove('open');
  sheet.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('locked');
  behind().forEach(el => el.inert = false);
  current = null;
  if (!fromHistory) {
    try {
      if (history.state && history.state.sheet) history.back();
      else history.replaceState(null, '', location.pathname + location.search);
    } catch {}
  }
  if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
}

function renderSheet() {
  const p = find(current.id);
  if (!p) return closeSheet();
  const tabs = [['overview', 'Overview'], ['download', p.data ? 'Download' : 'Visit']];
  if (p.data) tabs.push(['readme', 'Read me']);
  $('#sheet-body').innerHTML = `
    <img class="cover" src="${imageOf(p)}" alt="">
    <div class="sheet-head">
      <h2 id="sheet-title">${esc(p.title)}${p.status ? `<span class="badge">${esc(p.status)}</span>` : ''}</h2>
      <p class="tag">${esc(p.tagline)}</p>
    </div>
    <div class="tabs" role="tablist">${tabs.map(([k, l]) =>
      `<button type="button" role="tab" data-switch="${k}" aria-selected="${current.tab === k}">${l}</button>`).join('')}</div>
    <div class="sheet-pane" id="pane" role="tabpanel"></div>`;
  renderPane();
}

function renderPane() {
  const p = find(current.id), pane = $('#pane');
  pane.innerHTML = current.tab === 'download' ? downloadPane(p) : current.tab === 'readme' ? readmePane(p) : overviewPane(p);
  [...pane.children].forEach((el, i) => el.style.setProperty('--n', i));
}

function overviewPane(p) {
  const d = p.data;
  const facts = d ? [
    ['Language', d.language], ['Licence', d.license], ['Latest release', d.release && d.release.tag],
    ['Updated', ago(d.pushed_at)], ['Stars', d.stars || null]
  ].filter(f => f[1]) : [];
  return `
    <p>${esc(p.summary)}</p>
    ${p.points && p.points.length ? `<ul class="points">${p.points.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    ${p.steps ? `<h4>How to run it</h4><ol class="steps">${p.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}
    ${p.note ? `<p class="note">${esc(p.note)}</p>` : ''}
    <ul class="chips">${(p.stack || []).map(s => `<li>${esc(s)}</li>`).join('')}</ul>
    ${facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    <div class="links-row">
      ${d ? `<button class="btn solid" type="button" data-switch="download">${ICON.down}Go to downloads</button>
             <a class="btn glass" href="https://github.com/${esc(C.owner)}/${esc(d.name)}" target="_blank" rel="noopener">${ICON.out}View on GitHub</a>` : ''}
      ${p.live ? `<a class="btn glass" href="${esc(safe(p.live.url))}" target="_blank" rel="noopener">${ICON.out}${esc(p.live.label)}</a>` : ''}
    </div>`;
}

const fileRow = (label, detail, url, name, bytes) => `
  <li class="file">
    <div><strong>${esc(label)}</strong><small>${esc(detail)}</small></div>
    <a class="icon-btn" ${dl(url, name, bytes)} aria-label="Download ${esc(label)}">${ICON.down}</a>
  </li>`;

function downloadPane(p) {
  if (!p.data) {
    return `<p>This one is a live website, so there is nothing to download.</p>
      ${p.live ? `<div class="links-row"><a class="btn solid" href="${esc(safe(p.live.url))}" target="_blank" rel="noopener">${ICON.out}${esc(p.live.label)}</a></div>` : ''}`;
  }
  const files = filesOf(p), rel = p.data.release;
  const row = f => fileRow(f.label, `${f.name}, ${size(f.size)}`, f.url, f.name, f.size);
  let out = '';
  if (rel) out += `<p class="release">Latest release ${esc(rel.tag)}, published ${esc(ago(rel.published_at))}.</p>`;

  const order = Object.keys(BOARDS);
  const boards = [...new Set(files.filter(f => f.board).map(f => f.board))].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  if (p.flash && boards.length) {
    const b = boards.includes(current.board) ? current.board : boards.includes('esp32') ? 'esp32' : boards[0];
    const info = BOARDS[b];
    out += `<div class="boards" role="group" aria-label="Choose your board">${boards.map(x =>
      `<button type="button" data-board="${esc(x)}" aria-pressed="${x === b}">${esc(BOARDS[x] ? BOARDS[x].name : x.toUpperCase())}</button>`).join('')}</div>
      <ul class="files">${files.filter(f => f.board === b).map(row).join('')}</ul>`;
    if (info) out += `<h4>Flash addresses for ${info.name}</h4>
      <table class="offsets"><tr><th>File in the zip</th><th>Address</th></tr>
        <tr><td>bootloader.bin</td><td>${info.boot}</td></tr>
        <tr><td>partition-table.bin</td><td>0x8000</td></tr>
        <tr><td>ota_data_initial.bin</td><td>0xf000</td></tr>
        <tr><td>aerolink.bin</td><td>0x20000</td></tr></table>`;
    const other = files.filter(f => !f.board);
    if (other.length) out += `<ul class="files">${other.map(row).join('')}</ul>`;
  } else if (files.length) {
    out += `<ul class="files">${files.map(row).join('')}</ul>`;
  } else {
    out += `<p class="release">There is no packaged release for this project yet. You can download the source code.</p>`;
  }

  const sums = rel && rel.assets.find(a => /sha256|checksum/i.test(a.name));
  out += `<h4>Source code</h4><ul class="files">${fileRow('Source code (.zip)', `The ${p.data.default_branch} branch, always current`, sourceURL(p), `${p.title} source code`)}</ul>`;
  if (sums) out += `<p class="release" style="margin-top:14px">Want to verify a file? <a href="${esc(safe(sums.url))}" style="text-decoration:underline">Get the checksums</a>.</p>`;
  return out;
}

function readmePane(p) {
  const d = p.data;
  const link = `https://github.com/${C.owner}/${d.name}#readme`;
  if (d.readme) {
    const caveat = p.flash && /0xe000/i.test(d.readme) ? '<p class="note">For flashing, use the addresses on the Download tab. Some in this README do not match the current build.</p>' : '';
    return caveat + `<div class="readme">${markdown(d.readme, d.name, d.default_branch)}</div>`;
  }
  if (d.readme === undefined || d.readmeState === 'loading') return '<p class="release">Loading the README…</p>';
  return `<p>The README could not be shown here.</p><div class="links-row"><a class="btn solid" href="${esc(link)}" target="_blank" rel="noopener">${ICON.out}Read it on GitHub</a></div>`;
}

/* A small Markdown reader. Everything is escaped before any tag is added. */
function markdown(text, repo, branch) {
  const base = `https://github.com/${C.owner}/${repo}`;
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
  const lines = text.replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').split('\n');
  const out = [];
  const listRe = /^\s*([-*+]|\d+\.)\s+(.*)$/;
  let para = [];
  const flush = () => { if (para.length) { const h = inline(para.join(' ')).trim(); if (h) out.push(`<p>${h}</p>`); para = []; } };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let m;
    if ((m = line.match(/^\s*(```|~~~)/))) {
      flush();
      const code = [];
      while (++i < lines.length && !lines[i].trim().startsWith(m[1])) code.push(lines[i]);
      out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`);
    } else if ((m = line.match(/^(#{1,6})\s+(.*)$/))) {
      flush();
      const n = Math.min(m[1].length, 4);
      out.push(`<h${n}>${inline(m[2])}</h${n}>`);
    } else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      flush(); out.push('<hr>');
    } else if (line.trim().startsWith('|') && /^\s*\|[\s:|-]+\|?\s*$/.test(lines[i + 1] || '')) {
      flush();
      const cells = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => inline(c.trim()));
      let t = `<tr>${cells(line).map(c => `<th>${c}</th>`).join('')}</tr>`;
      i++;
      while ((lines[i + 1] || '').trim().startsWith('|')) t += `<tr>${cells(lines[++i]).map(c => `<td>${c}</td>`).join('')}</tr>`;
      out.push(`<div class="tw"><table>${t}</table></div>`);
    } else if (/^\s*>/.test(line)) {
      flush();
      const q = [line.replace(/^\s*>\s?/, '')];
      while (/^\s*>/.test(lines[i + 1] || '')) q.push(lines[++i].replace(/^\s*>\s?/, ''));
      out.push(`<blockquote><p>${inline(q.join(' '))}</p></blockquote>`);
    } else if ((m = line.match(listRe))) {
      flush();
      const tag = /\d/.test(m[1]) ? 'ol' : 'ul';
      const items = [m[2]];
      while (i + 1 < lines.length) {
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

/* ================================================================
   5. Live refresh: new repositories appear without waiting for a sync
================================================================ */
const gh = async path => {
  const r = await fetch('https://api.github.com' + path, { headers: { Accept: 'application/vnd.github+json' } });
  if (!r.ok) throw new Error(r.status);
  return r.json();
};
const signature = () => repos.map(r => [r.name, r.pushed_at, r.release && r.release.tag, r.description].join()).join(';');

async function refreshRelease(repo) {
  const key = 'pf:rel:' + repo.name;
  let rel = store.get(key, 30 * 6e4);
  if (!rel) {
    try {
      /* The list answers with [] for a repo that has no releases, so it never fires a 404. */
      const list = await gh(`/repos/${C.owner}/${encodeURIComponent(repo.name)}/releases?per_page=1`);
      const r = Array.isArray(list) ? list.find(x => !x.draft && !x.prerelease) || list[0] : null;
      if (!r) return false;
      rel = { tag: r.tag_name, published_at: r.published_at, assets: r.assets.map(a => ({ name: a.name, size: a.size, url: a.browser_download_url })) };
      store.set(key, rel);
    } catch { return false; }
  }
  if (!rel.assets.some(a => !NOT_A_DOWNLOAD.test(a.name))) return false;
  if (repo.release && String(rel.published_at) <= String(repo.release.published_at)) return false;
  repo.release = rel;
  return true;
}

async function refreshList() {
  if (PREVIEW) return;
  const key = 'pf:repos:' + C.owner;
  let list = store.get(key, 10 * 6e4);
  if (!list) {
    try {
      const raw = await gh(`/users/${C.owner}/repos?per_page=100&type=owner&sort=pushed`);
      if (!raw.length || raw.length >= 100) return;
      list = raw.map(r => ({
        name: r.name, description: r.description, language: r.language, stars: r.stargazers_count,
        fork: r.fork, archived: r.archived, pushed_at: r.pushed_at, created_at: r.created_at,
        default_branch: r.default_branch, topics: r.topics, homepage: r.homepage,
        license: r.license && r.license.spdx_id !== 'NOASSERTION' ? r.license.spdx_id : null
      }));
      store.set(key, list);
    } catch { return; }                                  // offline or rate-limited: keep the synced copy
  }
  const snapshot = new Map(DATA.repos.map(r => [r.name, r]));
  const before = signature(), changed = [];
  repos = list.map(r => {
    const old = snapshot.get(r.name);
    if (old && String(old.pushed_at) > String(r.pushed_at)) return { ...old };
    const merged = { ...old, ...r, license: r.license || (old && old.license), release: old ? old.release : null, readme: old ? old.readme : undefined };
    if (!old || r.pushed_at > old.pushed_at) changed.push(merged);
    return merged;
  });
  for (const r of changed.slice(0, 4)) await refreshRelease(r);
  if (signature() !== before) {
    buildModel(); renderAll();
    if (current) renderSheet();
  }
}

async function refreshOne(id) {
  const p = find(id);
  if (!p || !p.data) return;
  const repo = repos.find(r => r.name === p.data.name);
  if (!repo) return;
  if (repo.readme === undefined && repo.readmeState !== 'loading') {
    repo.readmeState = 'loading';
    try {
      if (PREVIEW) throw 0;
      const r = await fetch(`https://raw.githubusercontent.com/${C.owner}/${repo.name}/${repo.default_branch}/README.md`);
      repo.readme = r.ok ? await r.text() : '';
    } catch { repo.readme = ''; }
    repo.readmeState = 'done';
    buildModel();
    if (current && current.id === id && current.tab === 'readme') renderPane();
  }
  if (!PREVIEW && await refreshRelease(repo)) {
    buildModel(); renderAll();
    if (current && current.id === id) renderPane();
  }
}

/* ================================================================
   6. Scroll motion
================================================================ */
let words = [];
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.transform = `scaleX(${max > 0 ? clamp(scrollY / max) : 0})`;
  if (reduced) return;

  const about = $('#about').getBoundingClientRect();
  const lit = Math.round(clamp((innerHeight * .85 - about.top) / (about.height + innerHeight * .22)) * words.length);
  words.forEach((w, i) => w.classList.toggle('on', i < lit));
}

function startBands() {
  if (reduced) return;
  const box = $('.bands');
  let visible = false, x = 0, lastY = scrollY, vel = 0;
  const tick = () => {
    if (!visible) return;
    vel = lerp(vel, scrollY - lastY, .08); lastY = scrollY;
    x += .7 + Math.abs(vel) * .5;
    $$('.band').forEach(b => {
      const el = b.firstElementChild, w = el.scrollWidth / 3;
      if (!w) return;
      const off = x % w;
      el.style.transform = `translateX(${+b.dataset.dir < 0 ? -off : off - w}px) skewX(${clamp(-vel * .3, -9, 9)}deg)`;
    });
    requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    const was = visible; visible = e.isIntersecting;
    if (visible && !was) { lastY = scrollY; requestAnimationFrame(tick); }
  }).observe(box);
}

/* ---------- contact headline: letters grow heavier near the pointer ---------- */
function startWave() {
  const el = $('#wave'), text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  el.innerHTML = text.split(' ').map(w => `<span class="word" aria-hidden="true">${[...w].map(c => `<span class="l">${esc(c)}</span>`).join('')}</span>`).join(' ');
  const letters = $$('.l', el);
  const fix = () => {
    const fs = parseFloat(getComputedStyle(el).fontSize);
    letters.forEach(l => { l.style.width = ''; l.style.fontWeight = 600; });
    letters.map(l => l.getBoundingClientRect().width).forEach((w, i) => letters[i].style.width = w / fs + 'em');
  };
  document.fonts.ready.then(fix);
  addEventListener('resize', fix);
  if (reduced) return;
  let px = -1e4, py = -1e4, visible = false, last = 0, boxes = null, boxesAt = 0, dirty = true;
  const weights = letters.map(() => 600), shown = letters.map(() => 600);
  $('#contact').addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; last = performance.now(); });
  $('#contact').addEventListener('pointerleave', () => last = 0);
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  const tick = t => {
    if (!visible) return;
    const near = t - last < 2500;
    /* measure only when needed, never every frame */
    if (near && (dirty || !boxes || t - boxesAt > 400)) { boxes = letters.map(l => l.getBoundingClientRect()); boxesAt = t; dirty = false; }
    letters.forEach((l, i) => {
      const goal = near && boxes
        ? 340 + 660 * clamp(1 - Math.hypot(px - boxes[i].left - boxes[i].width / 2, py - boxes[i].top - boxes[i].height / 2) / 280)
        : 610 + 210 * Math.sin(t / 520 - i * .42);
      weights[i] = lerp(weights[i], goal, .14);
      const w = Math.round(weights[i]);
      if (w !== shown[i]) { shown[i] = w; l.style.fontWeight = w; }
    });
    requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    const was = visible; visible = e.isIntersecting;
    if (visible && !was) requestAnimationFrame(tick);
  }).observe(el);
}

/* ================================================================
   7. Pointer extras: glass highlight, magnetic buttons, tilt, ring, preview
================================================================ */
function startPointer() {
  let magnet = null, tilt = null;
  document.addEventListener('pointermove', e => {
    const glass = e.target.closest && e.target.closest('.glass');
    if (glass) {
      const r = glass.getBoundingClientRect();
      glass.style.setProperty('--mx', e.clientX - r.left + 'px');
      glass.style.setProperty('--my', e.clientY - r.top + 'px');
    }
    if (!fine || reduced) return;

    const m = e.target.closest('.magnetic');
    if (magnet && magnet !== m) magnet.style.translate = '';
    magnet = m;
    if (m) {
      const r = m.getBoundingClientRect();
      m.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .3}px`;
    }

    const t = e.target.closest('[data-tilt]');
    if (tilt && tilt !== t) { tilt.style.removeProperty('--rx'); tilt.style.removeProperty('--ry'); }
    tilt = t;
    if (t) {
      const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      t.style.setProperty('--ry', (x - .5) * 11 + 'deg');
      t.style.setProperty('--rx', (.5 - y) * 9 + 'deg');
      t.style.setProperty('--gx', x * 100 + '%');
      t.style.setProperty('--gy', y * 100 + '%');
    }
  }, { passive: true });

  if (!fine || reduced) return;
  const cursor = $('#cursor'), peek = $('#peek'), peekImg = $('img', peek);
  let x = 0, y = 0, cx = 0, cy = 0, px = 0, py = 0, running = false;
  const loop = () => {
    cx = lerp(cx, x, .22); cy = lerp(cy, y, .22);
    const oldX = px;
    px = lerp(px, clamp(x + 30, 8, innerWidth - 312), .12);
    py = lerp(py, clamp(y - 95, 8, innerHeight - 200), .12);
    cursor.style.transform = `translate(${cx}px,${cy}px)`;
    peek.style.transform = `translate(${px}px,${py}px) rotate(${clamp((px - oldX) * .7, -9, 9)}deg)`;
    if (Math.abs(cx - x) + Math.abs(cy - y) + Math.abs(px - oldX) > .15) requestAnimationFrame(loop);
    else running = false;
  };
  addEventListener('pointermove', e => {
    if (!cursor.classList.contains('live')) { cx = e.clientX; cy = e.clientY; px = cx; py = cy; cursor.classList.add('live'); }
    x = e.clientX; y = e.clientY;
    cursor.classList.toggle('hot', !!e.target.closest('a,button,input,label,#lens'));
    const row = e.target.closest('#list:not(.grid) .row');
    if (row && !e.target.closest('.dl')) {
      const p = find(row.dataset.id);
      if (p && peek.dataset.id !== row.dataset.id) { peek.dataset.id = row.dataset.id; peekImg.src = imageOf(p); }
      peek.classList.add('show');
    } else peek.classList.remove('show');
    if (!running) { running = true; requestAnimationFrame(loop); }
  }, { passive: true });
  addEventListener('scroll', () => peek.classList.remove('show'), { passive: true });
  document.addEventListener('pointerleave', () => { cursor.classList.remove('live'); peek.classList.remove('show'); });
  addEventListener('pointerdown', () => cursor.classList.add('down'));
  addEventListener('pointerup', () => cursor.classList.remove('down'));
}

/* ================================================================
   8. Theme, loader, wiring
================================================================ */
function setTheme(t) {
  root.dataset.theme = t;
  try { localStorage.setItem('theme', t); } catch {}
  $('meta[name=theme-color]').content = t === 'dark' ? '#000000' : '#f4f4f4';
  dispatchEvent(new Event('themechange'));
}

function entered() {
  root.classList.remove('loading');
  try { sessionStorage.setItem('entered', '1'); } catch {}
  window.PORTFOLIO_ENTERED = true;
  dispatchEvent(new Event('entered'));
}

function startLoader() {
  const loader = $('#loader');
  if (root.classList.contains('no-loader')) { loader.remove(); entered(); return; }
  const names = projects.filter(p => p.data && p.repo !== `${C.owner}.github.io`).map(p => p.title);
  let done = false, fontsReady = false;
  document.fonts.ready.then(() => fontsReady = true);
  const finish = () => {
    if (done) return;
    done = true;
    loader.classList.add('done');
    setTimeout(entered, 260);
    setTimeout(() => loader.remove(), 1200);
  };
  const start = performance.now(), length = 1600;
  const tick = t => {
    if (done) return;
    const k = clamp((t - start) / length), eased = 1 - Math.pow(1 - k, 2.2);
    $('#load-num').textContent = Math.round(eased * 100);
    $('#load-what').textContent = k < 1 && names.length ? `Loading ${names[Math.floor(eased * names.length) % names.length]}` : 'Ready';
    if (k >= 1 && fontsReady) return setTimeout(finish, 180);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  setTimeout(finish, 3400);                       // never trap a visitor behind the loader
  loader.addEventListener('click', finish);
  addEventListener('keydown', finish, { once: true });
}

function start() {
  buildModel();

  $('#about').innerHTML = C.about.split(' ').map(w => `<span>${esc(w)}</span>`).join(' ');
  words = $$('#about span');
  $('#filters').insertAdjacentHTML('beforeend', C.filters.map((f, i) =>
    `<button type="button" data-f="${esc(f)}" aria-pressed="${i === 0}">${esc(f)}</button>`).join(''));
  const SOCIAL_ICON = {
    GitHub: '<svg class="fill" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
    Instagram: '<svg class="fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>',
    X: '<svg class="fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    LinkedIn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 9v9M6.5 5.5v.1M11 18v-5a3 3 0 0 1 6 0v5M11 9v9"/></svg>'
  };
  const socialOrder = ['GitHub', 'Instagram', 'X', 'LinkedIn'];
  const socialLinks = Object.entries(C.person.links).sort((a, b) => {
    const ia = socialOrder.indexOf(a[0]), ib = socialOrder.indexOf(b[0]);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  $('#socials').innerHTML = socialLinks.map(([k, u]) =>
    `<li><a class="glass magnetic" href="${esc(safe(u))}" target="_blank" rel="noopener">${SOCIAL_ICON[k] || ICON.out}<span>${esc(k)}</span></a></li>`).join('');
  $('#mail').textContent = C.person.email;
  $('#mail').href = 'mailto:' + C.person.email;
  renderSynced();
  renderAll();
  startLoader();
  startWave();
  startBands();
  startPointer();

  /* one delegated click handler */
  document.addEventListener('click', e => {
    const opener = e.target.closest('[data-open]');
    if (opener) { e.preventDefault(); return openSheet(opener.dataset.open, opener.dataset.tab); }
    const file = e.target.closest('a[data-dl]');
    if (file) {
      file.classList.add('going');
      toast(`Downloading ${file.dataset.dl}${file.dataset.size ? `, ${file.dataset.size}` : ''}`);
      return setTimeout(() => file.classList.remove('going'), 2300);
    }
    if (e.target.closest('[data-close]')) return closeSheet();
    const sw = e.target.closest('[data-switch]');
    if (sw && current) {
      current.tab = sw.dataset.switch;
      $$('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.switch === current.tab));
      renderPane();
      // if the reader was far down, bring the new tab into view from its start
      const body = $('#sheet-body'), over = $('.tabs').getBoundingClientRect().top - body.getBoundingClientRect().top;
      if (over < 12) body.scrollTop += over - 12;
      return;
    }
    const board = e.target.closest('[data-board]');
    if (board && current) { current.board = board.dataset.board; return renderPane(); }
    const f = e.target.closest('[data-f]');
    if (f) return setFilter(f.dataset.f);
    const skill = e.target.closest('[data-skill]');
    if (skill) { userPicked = true; return selectSkill(skill.dataset.skill); }
  });

  $('#search').addEventListener('input', e => { query = e.target.value.trim().toLowerCase(); applyFilter(); });
  $('#reset').addEventListener('click', () => { query = ''; $('#search').value = ''; setFilter('All'); });
  $('#view').addEventListener('click', e => {
    const btn = e.currentTarget, on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', on);
    btn.setAttribute('aria-label', on ? 'Show as list' : 'Show as grid');
    $('#peek').classList.remove('show');
    flip(() => $('#list').classList.toggle('grid', on));
  });

  $('#copy').addEventListener('click', () => copyEmail());

  const themeBtn = $('#themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', e => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const r = e.currentTarget.getBoundingClientRect();
    root.style.setProperty('--tx', r.left + r.width / 2 + 'px');
    root.style.setProperty('--ty', r.top + r.height / 2 + 'px');
    sound('open');
    themeBtn.setAttribute('aria-label', next === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    if (document.startViewTransition && !reduced) document.startViewTransition(() => setTheme(next));
    else setTheme(next);
  });

  addEventListener('keydown', e => {
    if (current) {
      if (e.key === 'Escape') { if (!paletteOpen) closeSheet(); }
      if (e.key === 'Tab') {
        const f = $$('.sheet button, .sheet a[href]').filter(el => el.offsetParent);
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === $('.sheet'))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    } else if (e.key === '/' && document.activeElement !== $('#search')) {
      e.preventDefault(); $('#search').focus();
    }
  });

  const fromHash = () => location.hash.startsWith('#p/') ? decodeURIComponent(location.hash.slice(3)) : null;
  addEventListener('popstate', () => {
    const id = fromHash();
    id ? openSheet(id, 'overview', false) : closeSheet(true);
  });
  if (fromHash()) openSheet(fromHash(), 'overview', false);

  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; onScroll(); });
  }, { passive: true });
  addEventListener('resize', () => { onScroll(); syncFilterPill(); drawWires(); });
  document.fonts.ready.then(() => { syncFilterPill(); drawWires(); });

  /* headings, counters, navigation pill, skill auto-play */
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); seen.unobserve(e.target);
  }), { threshold: .4 });
  $$('.title').forEach(t => seen.observe(t));

  const countObs = new IntersectionObserver((es, o) => {
    if (!es.some(e => e.isIntersecting)) return;
    counted = true; o.disconnect();
    const nums = $$('#numbers b, .stat b[data-n]');
    if (reduced) { nums.forEach(b => b.textContent = b.dataset.n); return; }
    const t0 = performance.now();
    const tick = t => {
      const k = clamp((t - t0) / 1400);
      const e = 1 - Math.pow(1 - k, 3);
      nums.forEach(b => b.textContent = Math.round(+b.dataset.n * e));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: .35 });
  const statsEl = $('.stats'); if (statsEl) countObs.observe(statsEl);
  countObs.observe($('#numbers'));

  /* old header: nav pill indicator follows the section in view */
  const navLinks = $$('#navLinks a'), navInd = $('#navInd');
  let activeLink = null;
  const moveInd = a => {
    if (!navInd) return;
    if (!a) { navInd.style.opacity = 0; return; }
    navInd.style.opacity = 1; navInd.style.width = a.offsetWidth + 'px';
    navInd.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  const setActive = id => {
    activeLink = navLinks.find(a => a.getAttribute('href') === '#' + id) || null;
    navLinks.forEach(a => a.removeAttribute('aria-current'));
    if (activeLink) activeLink.setAttribute('aria-current', 'true');
    moveInd(activeLink);
  };
  navLinks.forEach(a => {
    a.addEventListener('pointerenter', () => moveInd(a));
    a.addEventListener('focus', () => moveInd(a));
    a.addEventListener('pointerleave', () => moveInd(activeLink));
    a.addEventListener('blur', () => moveInd(activeLink));
  });
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
  ['profile', 'work', 'projects', 'stack', 'contact'].forEach(id => { const s = document.getElementById(id); if (s) spy.observe(s); });
  new IntersectionObserver(es => { if (es[0].isIntersecting) setActive(null); }, { rootMargin: '-40% 0px -40% 0px' }).observe($('#top'));

  let auto = null;
  new IntersectionObserver(([e]) => {
    clearInterval(auto);
    if (!e.isIntersecting || reduced) return;
    drawWires();
    auto = setInterval(() => {
      if (userPicked || current) return;
      const all = $$('#skills button').map(b => b.dataset.skill);
      selectSkill(all[(all.indexOf(skillPicked) + 1) % all.length]);
    }, 2800);
  }, { threshold: .25 }).observe($('#map'));

  clock();
  menuInit();
  startSound();
  paletteInit();

  refreshList();
}

/* ================================================================
   9. Old header: clock, mobile menu, command palette, interface sound
================================================================ */
function clock() {
  const k = $('#paletteKbd');
  if (k && !/mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)) k.textContent = 'Ctrl K';
  const el = $('#clockText'); if (!el) return;
  const fmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
  const tick = () => { el.textContent = fmt.format(new Date()) + ' IST'; };
  tick(); setInterval(tick, 15000);
}

function menuInit() {
  const btn = $('#menuBtn'), menu = $('#menu');
  if (!btn || !menu) return;
  let lockY = 0;
  const isOpen = () => root.classList.contains('menu-open');
  const set = open => {
    if (open === isOpen()) return;
    if (open) {
      lockY = scrollY;
      document.body.style.top = `-${lockY}px`;
      document.body.classList.add('is-locked');
      sound('open');
    } else {
      document.body.classList.remove('is-locked');
      document.body.style.top = '';
      const y = lockY; root.style.scrollBehavior = 'auto'; scrollTo(0, y); root.style.scrollBehavior = '';
    }
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
    behind().forEach(el => { if (el && el !== $('.nav')) el.inert = open; });
  };
  menu.setAttribute('aria-hidden', 'true');
  btn.addEventListener('click', () => set(!isOpen()));
  menu.addEventListener('click', e => { if (e.target === menu) set(false); });
  $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  addEventListener('resize', () => { if (innerWidth > 760) set(false); });
}

let paletteOpen = false, paletteSel = 0, paletteResults = [];
const paletteEl = $('#palette'), paletteInput = $('#paletteInput'), paletteList = $('#paletteList');
function paletteItems() {
  const items = [];
  [['profile', 'Profile', 'Who I am'], ['work', 'Work', 'Selected work'], ['projects', 'Projects', 'Live from GitHub'], ['stack', 'Stack', 'What I work with'], ['contact', 'Contact', 'Say hello']]
    .forEach(([id, t, s]) => items.push({ kind: 'Section', icon: ICON.hash, title: t, sub: s, run: () => { location.hash = '#' + id; } }));
  projects.forEach(p => items.push({ kind: 'Project', icon: ICON.box, title: p.title, sub: p.tagline || '', run: () => openSheet(idOf(p), 'overview') }));
  Object.entries(C.person.links).forEach(([k, u]) => items.push({ kind: 'Link', icon: ICON.out, title: k, sub: u.replace(/^https?:\/\/(www\.)?/, ''), run: () => window.open(u, '_blank', 'noopener') }));
  projects.filter(p => p.live && p.live.url.startsWith('https://')).forEach(p => items.push({ kind: 'Link', icon: ICON.out, title: p.live.label || p.title, sub: p.title, run: () => window.open(p.live.url, '_blank', 'noopener') }));
  items.push({ kind: 'Action', icon: ICON.mail, title: 'Copy email', sub: C.person.email, run: () => copyEmail() });
  items.push({ kind: 'Action', icon: ICON.sun, title: 'Toggle theme', sub: 'Switch between black and white', run: () => $('#themeBtn').click() });
  items.push({ kind: 'Action', icon: ICON.hash, title: 'Back to top', sub: 'Return to the hero', run: () => { location.hash = '#top'; } });
  return items;
}
function renderPalette() {
  const q = paletteInput.value.trim().toLowerCase();
  paletteResults = paletteItems().filter(it => !q || (it.title + ' ' + it.sub + ' ' + it.kind).toLowerCase().includes(q));
  if (paletteSel >= paletteResults.length) paletteSel = 0;
  if (!paletteResults.length) {
    paletteList.innerHTML = `<li class="palette__empty">Nothing matches “${esc(q)}”</li>`;
    return;
  }
  paletteList.innerHTML = paletteResults.map((it, i) => `
    <li role="option" aria-selected="${i === paletteSel}"><button type="button" data-i="${i}" aria-selected="${i === paletteSel}">
      <span class="ic">${it.icon}</span><span class="tx"><b>${esc(it.title)}</b><span>${esc(it.sub)}</span></span><span class="kind">${esc(it.kind)}</span>
    </button></li>`).join('');
  const sel = paletteList.querySelector('button[aria-selected="true"]');
  if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
}
function openPalette() {
  if (!paletteEl) return;
  if (current) closeSheet();
  paletteOpen = true;
  paletteEl.classList.add('is-open'); paletteEl.setAttribute('aria-hidden', 'false');
  paletteInput.value = ''; paletteSel = 0; renderPalette();
  sound('open');
  setTimeout(() => paletteInput.focus(), 60);
}
function closePalette() {
  if (!paletteOpen) return;
  paletteOpen = false;
  paletteEl.classList.remove('is-open'); paletteEl.setAttribute('aria-hidden', 'true');
  sound('close');
}
function paletteRun(i) {
  const it = paletteResults[i]; if (!it) return;
  if (it.kind === 'Section') { closePalette(); it.run(); return; }
  closePalette(); it.run();
}
function paletteInit() {
  if (!paletteEl) return;
  $('#paletteBtn').addEventListener('click', () => paletteOpen ? closePalette() : openPalette());
  paletteEl.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) { closePalette(); return; }
    const b = e.target.closest('button[data-i]');
    if (b) paletteRun(+b.dataset.i);
  });
  paletteInput.addEventListener('input', () => { paletteSel = 0; renderPalette(); });
  addEventListener('keydown', e => {
    const meta = e.metaKey || e.ctrlKey;
    if (meta && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); paletteOpen ? closePalette() : openPalette(); return; }
    if (!paletteOpen) return;
    if (e.key === 'Escape') { closePalette(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (paletteResults.length) { paletteSel = (paletteSel + (e.key === 'ArrowDown' ? 1 : -1) + paletteResults.length) % paletteResults.length; renderPalette(); }
      return;
    }
    if (e.key === 'Enter') { e.preventDefault(); paletteRun(paletteSel); }
  });
}

async function copyEmail() {
  try { await navigator.clipboard.writeText(C.person.email); sound('done'); toast('Email copied'); }
  catch {
    const r = document.createRange(); r.selectNodeContents($('#mail'));
    getSelection().removeAllRanges(); getSelection().addRange(r);
    toast('Copy is blocked here. The address is selected for you.');
  }
}

/* Small glass sounds, made with the Web Audio API. Nothing is downloaded. */
let audioCtx = null, soundOn = true;
try { soundOn = localStorage.getItem('sound') !== 'off'; } catch {}
function sound(kind) {
  if (!soundOn) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const note = (f0, f1, dur, vol, type = 'sine', at = 0) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      const t = now + at;
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(audioCtx.destination);
      o.start(t); o.stop(t + dur + 0.03);
    };
    if (kind === 'open') { note(520, 880, .16, .05); note(1040, 1320, .12, .018, 'sine', .04); }
    else if (kind === 'close') note(760, 420, .14, .045);
    else if (kind === 'done') { note(660, 660, .1, .04); note(990, 990, .16, .035, 'sine', .09); }
    else note(320, 240, .05, .026, 'triangle');
  } catch {}
}
function startSound() {
  const sb = $('#soundBtn');
  if (sb) {
    sb.setAttribute('aria-pressed', String(soundOn));
    sb.setAttribute('aria-label', soundOn ? 'Mute interface sounds' : 'Turn interface sounds on');
    sb.addEventListener('click', () => {
      soundOn = !soundOn;
      try { localStorage.setItem('sound', soundOn ? 'on' : 'off'); } catch {}
      sb.setAttribute('aria-pressed', String(soundOn));
      sb.setAttribute('aria-label', soundOn ? 'Mute interface sounds' : 'Turn interface sounds on');
      if (soundOn) sound('open');
      toast(soundOn ? 'Interface sounds on' : 'Interface sounds muted');
    });
  }
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-open], .btn, .mini, .row-main, .dl, .socials a, .skills button, .filters button, .boards button, .tabs button, .palette__list button');
    if (!el || el.id === 'soundBtn' || el.id === 'themeBtn') return;
    sound(el.matches('[data-open], .mini, .row-main, .tabs button, .palette__list button') ? 'open' : 'tick');
  }, true);
}

start();
})();
