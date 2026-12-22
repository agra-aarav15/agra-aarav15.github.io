(() => {
  'use strict';

  const PROJECTS = [
    {
      id: 'mittimotion',
      num: '02',
      title: 'MittiMotion',
      kind: 'AI Motion Editor',
      filter: 'ai',
      year: '2026',
      status: 'v0.4.0 · AGPL-3.0',
      live: true,
      line: 'Local-first multi-track motion-graphics editor for Windows, Linux and Android. Media stays in place on disk — nothing uploaded.',
      image: 'images/motion.jpg',
      alt: 'MittiMotion desktop timeline and live compositor interface',
      imgClass: 'card__media--top',
      tags: ['TypeScript', 'React', 'Electron', 'Capacitor'],
      repoUrl: 'https://github.com/agra-aarav15/mittimotion',
      releaseUrl: 'https://github.com/agra-aarav15/mittimotion/releases/latest',
      story: [
        'MittiMotion is a free, local-first motion-graphics video editor with a real multi-track timeline, inspector and live preview — built for Windows, Linux and Android from one TypeScript codebase.',
        'Media is referenced in place on desktop instead of uploaded to a server. No account, no watermark and no monthly fee. v0.4.0 ships Windows installer and portable binaries, Linux AppImage and .deb, and an Android APK.'
      ],
      highlights: [
        'Multi-track timeline with live compositor preview',
        'Media referenced in place on disk',
        'Windows, Linux and Android from one codebase',
        'Type-checked with tsc --noEmit on every build'
      ]
    },
    {
      id: 'mitticloud',
      num: '03',
      title: 'MittiCloud',
      kind: 'Phone-first Cloud',
      filter: 'infra',
      year: '2026',
      status: 'v0.20.1 · AGPL-3.0',
      live: true,
      line: 'Turns an old Android phone into a free personal cloud with photo backup, site hosting, live Node apps and real SSH access.',
      image: 'images/phone.jpg',
      alt: 'Smartphone charging on a dark shelf lit by a single shaft of light, representing MittiCloud',
      tags: ['Node.js', 'Android', 'SQLite', 'SSH'],
      repoUrl: 'https://github.com/agra-aarav15/mitticloud',
      releaseUrl: 'https://github.com/agra-aarav15/mitticloud/releases/latest',
      story: [
        'MittiCloud turns a spare phone into a working home server: photo backup with duplicate detection, a file drive, static site and live Node app hosting, and standard SSH access.',
        'Runs on Node 20 with a one-tap Android APK or a single-line VPS installer, wake locks, health checks and a 65-test suite covering the plumbing.'
      ],
      highlights: [
        'Photo vault with duplicate detection',
        'Hosts static sites and live Node apps',
        'Standard SSH access for desktop clients',
        '65-test suite guarding storage and health checks'
      ]
    },
    {
      id: 'unibot',
      num: '04',
      title: 'UniBot',
      kind: 'Autonomous Agent',
      filter: 'ai',
      year: '2026',
      status: 'Open source · MIT',
      live: true,
      line: 'Local-first AI worker that researches a niche, generates a sellable PDF/ZIP product and drafts its listing on a daily schedule.',
      image: 'images/unibot.jpg',
      alt: 'UniBot local dashboard showing a scheduled daily run and generated product outbox',
      imgClass: 'card__media--top',
      tags: ['Node.js', 'SQLite', 'Ollama', 'Gemini'],
      repoUrl: 'https://github.com/agra-aarav15/unibot',
      story: [
        'UniBot binds to loopback only at 127.0.0.1:4317 with zero accounts or external servers. Its SQLite queue handles crash recovery, three retries per task and idempotent daily runs.',
        'Honest status: research, coding, marketing and operations run end to end; sales and finance are dashboards and manual task lists only with no marketplace account connected yet.'
      ],
      highlights: [
        'Loopback-only daemon on 127.0.0.1:4317',
        'SQLite queue with crash recovery and retries',
        'One scheduled run per day enforced by UNIQUE key',
        '68 tests covering the local pipeline'
      ]
    },
    {
      id: 'clipblitz-ai-shorts',
      num: '05',
      title: 'ClipBlitz',
      kind: 'AI Shorts Factory',
      filter: 'ai',
      year: '2026',
      status: 'v5.7.3 · Releases',
      live: true,
      line: 'Self-hosted video clipper: long video in, scored 9:16 captioned shorts out using story-first cuts, laughter detection and FFmpeg.',
      image: 'images/studio.jpg',
      alt: 'ClipBlitz Studio interface showing live 9:16 caption preview and caption styles',
      imgClass: 'card__media--top',
      tags: ['Python', 'FFmpeg', 'Groq', 'Gemini'],
      repoUrl: 'https://github.com/agra-aarav15/clipblitz-ai-shorts',
      releaseUrl: 'https://github.com/agra-aarav15/clipblitz-ai-shorts/releases/latest',
      story: [
        'Instead of blindly slicing every 30 seconds, ClipBlitz segments long videos into self-contained stories, finds tight cuts using laughter and vocal energy, and snaps edits to sentence boundaries.',
        'An independent LLM judge grades each cut before rendering animated captions, 9:16 blur-pad framing, copyright risk notes and optional YouTube upload.'
      ],
      highlights: [
        'Story-first segmentation and energy-aware cuts',
        'Independent pass/fail judge with honest scores',
        '9:16 blur-pad framing and animated captions',
        'Windows package with bundled FFmpeg'
      ]
    },
    {
      id: 'leadpilot-whatsapp-ai',
      num: '06',
      title: 'LeadPilot',
      kind: 'WhatsApp Sales AI',
      filter: 'ai',
      year: '2026',
      status: 'v2.0.0 · Releases',
      live: true,
      line: 'WhatsApp AI sales rep that answers leads in seconds, scores them 0–100, fails over cleanly and escalates hot leads on a kanban CRM.',
      image: 'images/sales.jpg',
      alt: 'Smartphone displaying a messaging conversation next to a pen on a dark desk',
      imgClass: 'card__media--crop',
      tags: ['Node.js', 'WhatsApp API', 'n8n', 'Groq'],
      repoUrl: 'https://github.com/agra-aarav15/leadpilot-whatsapp-ai',
      releaseUrl: 'https://github.com/agra-aarav15/leadpilot-whatsapp-ai/releases/latest',
      story: [
        'Answers incoming WhatsApp leads via the official Cloud API, QR demo mode or an n8n workflow pack. Extracts intent, budget and urgency, then scores each lead from 0 to 100.',
        'Built not to drop leads: 30-second timeouts, retry backoff, Groq primary with Gemini failover, idempotent webhooks and a graceful fallback reply.'
      ],
      highlights: [
        '0–100 lead scoring with auto-promotion at 60',
        'Groq primary + Gemini failover chain',
        'Official Cloud API, QR mode and n8n pack',
        'Drag-and-drop sales kanban dashboard'
      ]
    },
    {
      id: 'cfnkurties',
      num: '07',
      title: 'cfnkurties.in',
      kind: 'Live Storefront',
      filter: 'web',
      year: '2025',
      status: 'Live · Private repo',
      live: true,
      line: 'Production e-commerce storefront rebuilt in React and Tailwind, self-hosted on Oracle Cloud behind Apache, Cloudflare and UFW.',
      image: 'images/store.jpg',
      alt: 'Monochrome photograph of an embroidered kurti on a dark textured wall for cfnkurties.in',
      tags: ['React', 'Tailwind', 'Oracle Cloud', 'Apache'],
      liveUrl: 'https://cfnkurties.in',
      story: [
        'A real live clothing storefront, not a mockup. Rebuilt the front end in React and Tailwind, moved hosting to Oracle Cloud under full control, and locked down Apache and UFW.',
        'Measured honestly on 18 December 2026: homepage HTML is 62 KB uncompressed, while three large product JPEGs make up 5.8 MB of the 6.8 MB asset load — making image compression the clear next win.'
      ],
      highlights: [
        'Live production store at cfnkurties.in',
        'React + Tailwind UI rebuild',
        'Oracle Cloud + Cloudflare + Apache + UFW',
        '62 KB HTML; next optimization is product images'
      ]
    },
    {
      id: 'examcracker',
      num: '08',
      title: 'ExamCracker',
      kind: 'Offline Practice Desk',
      filter: 'web',
      year: '2026',
      status: 'Local app · Offline',
      live: false,
      line: 'Offline MCQ practice desk for JEE Main, NEET, UPSC, SSC CGL and IBPS PO with 3,072 questions, instant explanations and mistake retries.',
      image: 'images/examcracker.png',
      alt: 'ExamCracker home screen showing five Indian entrance exams and the offline question pool',
      imgClass: 'card__media--top',
      tags: ['Node.js', 'Vanilla JS', 'Offline Pool'],
      story: [
        'Built for Indian entrance exam preparation without accounts, tracking or monthly fees. Students pick an exam, subject and paper size, attempt questions one at a time, and see explanations immediately.',
        'Powered by an offline curated pool of 3,072 question objects across 1,992 unique facts plus 76 parametric templates, with custom CSV/JSON/notes import and automatic mistake-retry rounds.'
      ],
      highlights: [
        '5 exams: JEE Main, NEET UG, UPSC, SSC CGL, IBPS PO',
        '3,072 question objects over 1,992 unique facts',
        'Instant explanations and mistake-retry rounds',
        'Works fully offline — currently a local build'
      ]
    },
    {
      id: 'study-os',
      num: '09',
      title: 'Study OS',
      kind: 'Local Study Planner',
      filter: 'web',
      year: '2026',
      status: 'Local app · No remote',
      live: false,
      line: 'Local study planner that turns your class, board and exam date into an adaptive day-by-day schedule with spaced revision.',
      image: 'images/study-os.png',
      alt: 'Study OS Today dashboard in deep slate green, paper white, ink teal and soft gold',
      imgClass: 'card__media--top',
      tags: ['Node.js', 'Vanilla JS', 'JSON Store'],
      story: [
        'Built with zero npm dependencies and saved as a single JSON file on disk. Covers built-in CBSE, ICSE and college syllabus maps, interleaved daily plans, Sunday checks and +2/+6/+14 day revision spacing.',
        'Includes six screens (Today, Plan, Syllabus, Notes, Mocks, Progress), weighted progress math, backup/restore and a 48-test suite covering the planner and API.'
      ],
      highlights: [
        'Built-in CBSE, ICSE and college syllabus maps',
        'Adaptive schedule with +2 / +6 / +14 day revision',
        'Zero external packages, 48 passing tests',
        'Saved locally in JSON — no public remote yet'
      ]
    }
  ];

  const AEROLINK_CASE = {
    id: 'aerolink',
    title: 'AeroLink',
    kind: 'ESP32 Firmware · Flagship',
    year: '2026',
    status: 'build-26 · MIT License',
    image: 'images/radio.jpg',
    alt: 'AeroLink ESP32 board macro photograph',
    repoUrl: 'https://github.com/agra-aarav15/Aerolink',
    releaseUrl: 'https://github.com/agra-aarav15/Aerolink/releases/latest',
    tags: ['C', 'ESP-IDF', 'FreeRTOS', 'ESP32', 'MQTT', 'PlatformIO'],
    story: [
      'AeroLink turns a six-dollar ESP32 microcontroller into a full Wi-Fi range extender managed from a frosted-glass dashboard served straight from the chip. No companion app, no cloud account, no subscription.',
      'Written in C on ESP-IDF and FreeRTOS, it handles scanning, firewall ACLs, port forwarding, DHCP reservations, OTA firmware updates, wired Ethernet uplink on WT32-ETH01 and Home Assistant auto-discovery over MQTT.'
    ],
    highlights: [
      'Flashable binaries for ESP32, S2, S3, C5 and C6',
      'Self-hosted frosted-glass web dashboard',
      'Firewall ACLs, port forwarding and DHCP reservations',
      'OTA updates and Home Assistant over MQTT',
      'Wired Ethernet uplink support (WT32-ETH01)',
      'Build #26 released openly under MIT'
    ]
  };

  const ALL_CASES = new Map([[AEROLINK_CASE.id, AEROLINK_CASE]]);
  for (const p of PROJECTS) ALL_CASES.set(p.id, p);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  /* -------------------- Render Selected Work -------------------- */
  const workGrid = $('#workGrid');
  function renderProjects() {
    if (!workGrid) return;
    workGrid.innerHTML = PROJECTS.map((p) => {
      const primaryLink = p.liveUrl
        ? `<a class="card__link" href="${esc(p.liveUrl)}" target="_blank" rel="noopener">Live site ↗</a>`
        : p.repoUrl
          ? `<a class="card__link" href="${esc(p.repoUrl)}" target="_blank" rel="noopener">Repo ↗</a>`
          : '';
      return `
        <article class="card reveal" data-filter="${esc(p.filter)}">
          <div class="card__media ${esc(p.imgClass || '')}">
            <img src="${esc(p.image)}" alt="${esc(p.alt)}" loading="lazy">
            <span class="card__num mono">${esc(p.num)}</span>
          </div>
          <div class="card__body">
            <div class="card__top">
              <h3 class="card__title">${esc(p.title)}</h3>
              <span class="card__kind">${esc(p.kind)}</span>
            </div>
            <p class="card__line">${esc(p.line)}</p>
            <ul class="card__tags">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
            <div class="card__foot">
              <span class="card__status${p.live ? ' is-live' : ''}">${esc(p.status)}</span>
              <div class="card__links">
                ${primaryLink}
                <button class="card__link card__link--muted" type="button" data-case="${esc(p.id)}">Details →</button>
              </div>
            </div>
          </div>
        </article>`;
    }).join('');
  }
  renderProjects();

  /* -------------------- Filter buttons -------------------- */
  $$('.filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.filter;
      $$('.filter').forEach((b) => b.classList.toggle('is-active', b === btn));
      $$('.card', workGrid).forEach((card) => {
        const show = val === 'all' || card.dataset.filter === val;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* -------------------- Subtle card specular sheen -------------------- */
  if (fine && !reduced && workGrid) {
    workGrid.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  }

  /* -------------------- Scroll reveals & sticky chrome -------------------- */
  const reveals = $$('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const ent of entries) {
        if (ent.isIntersecting) {
          ent.target.classList.add('is-in');
          io.unobserve(ent.target);
        }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  }

  const topbar = $('#topbar');
  const scrollFill = $('#scrollFill');
  const focalBeam = $('#focalBeam');
  const navLinks = $$('.nav a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);

  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;
  let rafLight = 0;

  function stepLight() {
    curX += (targetX - curX) * 0.06;
    curY += (targetY - curY) * 0.06;
    if (focalBeam) {
      focalBeam.style.setProperty('--lx', `${curX.toFixed(2)}px`);
      focalBeam.style.setProperty('--ly', `${curY.toFixed(2)}px`);
    }
    if (Math.abs(targetX - curX) > 0.25 || Math.abs(targetY - curY) > 0.25) {
      rafLight = requestAnimationFrame(stepLight);
    } else {
      rafLight = 0;
    }
  }

  if (fine && !reduced) {
    window.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -36;
      const ny = (e.clientY / window.innerHeight - 0.5) * -24;
      targetX = nx;
      targetY = ny;
      if (!rafLight) rafLight = requestAnimationFrame(stepLight);
    }, { passive: true });
  }

  function onScroll() {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (topbar) topbar.classList.toggle('is-scrolled', y > 24);
    if (scrollFill) scrollFill.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
    if (focalBeam && !reduced) {
      const fade = Math.max(0.32, 1 - y / (window.innerHeight * 1.8));
      focalBeam.style.setProperty('--lo', fade.toFixed(3));
    }
    let current = '';
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 160) current = sec.id;
    }
    navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === `#${current}`));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* -------------------- Theme toggle -------------------- */
  const themeBtn = $('#themeBtn');
  function applyTheme(next) {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = next === 'light' ? '#f4f2ec' : '#08090b';
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', next === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    }
  }
  applyTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  themeBtn?.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
  });

  /* -------------------- Mobile drawer -------------------- */
  const menuBtn = $('#menuBtn');
  const drawer = $('#mobileDrawer');
  function setDrawer(open) {
    if (!menuBtn || !drawer) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    drawer.hidden = !open;
  }
  menuBtn?.addEventListener('click', () => setDrawer(drawer.hidden));
  $$('a', drawer || document.createElement('div')).forEach((a) => a.addEventListener('click', () => setDrawer(false)));

  /* -------------------- IST clock -------------------- */
  const clockText = $('#clockText');
  function tickClock() {
    if (!clockText) return;
    try {
      const s = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false
      }).format(new Date());
      clockText.textContent = `${s} IST`;
    } catch {
      clockText.textContent = 'India · IST';
    }
  }
  tickClock();
  setInterval(tickClock, 30000);

  /* -------------------- Toast & copy email -------------------- */
  const toast = $('#toast');
  let toastTimer = 0;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2400);
  }

  const copyBtn = $('#copyEmail');
  copyBtn?.addEventListener('click', async () => {
    const email = copyBtn.dataset.email || 'aarya121411@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      showToast('Email copied to clipboard');
      const lbl = $('#copyLabel');
      if (lbl) {
        lbl.textContent = 'Copied';
        setTimeout(() => { lbl.textContent = 'Copy email'; }, 2000);
      }
    } catch {
      showToast(email);
    }
  });

  /* -------------------- Case study drawer -------------------- */
  const modal = $('#caseModal');
  const modalBody = $('#modalBody');
  let lastTrigger = null;

  function openCase(id, trigger) {
    const item = ALL_CASES.get(id);
    if (!item || !modal || !modalBody) return;
    lastTrigger = trigger || null;
    const links = [
      item.liveUrl ? `<a class="btn btn--light" href="${esc(item.liveUrl)}" target="_blank" rel="noopener">Visit live site ↗</a>` : '',
      item.repoUrl ? `<a class="btn btn--${item.liveUrl ? 'line' : 'light'}" href="${esc(item.repoUrl)}" target="_blank" rel="noopener">View on GitHub ↗</a>` : '',
      item.releaseUrl ? `<a class="btn btn--line" href="${esc(item.releaseUrl)}" target="_blank" rel="noopener">Latest release</a>` : ''
    ].filter(Boolean).join('');

    const heroMod = item.imgClass === 'card__media--top' ? ' modal__hero--top'
      : item.imgClass === 'card__media--crop' ? ' modal__hero--crop' : '';

    modalBody.innerHTML = `
      <img class="modal__hero${heroMod}" src="${esc(item.image)}" alt="${esc(item.alt)}">
      <div class="modal__content">
        <p class="modal__meta">${esc(item.kind)} · ${esc(item.year)} · ${esc(item.status)}</p>
        <h3 class="modal__title" id="modalTitle">${esc(item.title)}</h3>
        ${item.line ? `<p class="modal__tagline">${esc(item.line)}</p>` : ''}
        ${item.story.map((p) => `<p class="modal__text">${esc(p)}</p>`).join('')}
        <ul class="modal__list">${item.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
        <ul class="card__tags">${item.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="action-row">${links || '<span class="card__status">Local project — source not published publicly yet.</span>'}</div>
      </div>`;

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modal.querySelector('.modal__close')?.focus();
  }

  function closeCase() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastTrigger?.focus?.();
  }

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-case]');
    if (opener) {
      openCase(opener.dataset.case, opener);
      return;
    }
    if (e.target.closest('[data-close]')) closeCase();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal?.classList.contains('is-open')) closeCase();
      else if (drawer && !drawer.hidden) setDrawer(false);
    }
  });

  /* -------------------- Live GitHub summary (with calm fallback) -------------------- */
  const ghLine = $('#ghLine');
  const heroRepos = $('#heroRepos');
  const heroUpdated = $('#heroUpdated');
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  (async () => {
    try {
      const res = await fetch('https://api.github.com/users/agra-aarav15', {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!res.ok) throw new Error('status');
      const user = await res.json();
      if (typeof user.public_repos === 'number') {
        if (heroRepos) heroRepos.textContent = String(user.public_repos);
        if (ghLine) ghLine.textContent = `${user.public_repos} public repos · ${user.followers || 0} followers`;
      }
      if (user.updated_at && heroUpdated) {
        heroUpdated.textContent = String(new Date(user.updated_at).getFullYear());
      }
    } catch {
      if (ghLine) ghLine.textContent = '15 public repos · Prayagraj, India';
    }
  })();
})();
