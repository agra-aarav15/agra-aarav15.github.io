(() => {
'use strict';

/* =====================================================================
   CONFIG — the only part you normally need to touch
   ===================================================================== */
const CONFIG = {
  user: 'agra-aarav15',                       // GitHub username the projects are pulled from
  hide: ['.github'],                          // repo names to leave out (case-insensitive)
  showForks: false,                            // set true to list forked repos too
  revalidateSeconds: 60,                       // shortest gap between two background GitHub checks
  autoRefreshMinutes: 5,                       // the page re-checks GitHub on this interval while open
  newBadgeDays: 45                             // repos created within this many days get a "New" tag
};
/* Tuned-down canvases on modest machines and every touch phone — fewer dots, lower caps, same look. */
const MOBILE = matchMedia('(max-width: 760px), (pointer: coarse), (hover: none) and (any-pointer: coarse)').matches || innerWidth <= 760;
const LOWPOWER = MOBILE || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;

/* Used only when GitHub's own description for a repo is empty. */
const OVERRIDES = {
  'aerolink': { desc: 'ESP32 Wi-Fi range extender in C on ESP-IDF. Serves its own glass dashboard with a network scanner, firewall ACLs, OTA updates and MQTT.' },
  'myraa':    { desc: 'A personal 3D AI companion and autonomous PC control engine. It listens, remembers, speaks, and drives your computer. Windows, Android, macOS and Linux.' },
  'agra-aarav15.github.io': { desc: 'The original portfolio — where this story started, kept online as the before photo while this archive pulls everything live from GitHub.' }
};

/* Offline copy. Shown only if GitHub can't be reached AND the visitor has no cached copy. */
const SNAPSHOT = [
  { name:'mitticloud', lang:'JavaScript', stars:0, forks:0, desc:'Turn an old Android phone into a free personal cloud — photo backup with dedupe, website hosting, background AI agent, lock, health checks and a 65-test suite. AGPL-3.0' },
  { name:'clipblitz-ai-shorts', lang:'Python', stars:2, forks:0, desc:'AI Shorts Factory. YouTube link in, top-3 viral clips out — stories, cuts, judge, honest scores. Laughter detection, 9:16 blur-pad, animated captions.' },
  { name:'MYRAA', lang:'JavaScript', stars:0, forks:1, desc:'Autonomous 3D AI desktop companion and PC control engine. Expressive kinematics, native input simulation, browser automation and developer tool execution.' },
  { name:'Aerolink', lang:'C', stars:0, forks:0, desc:'The most advanced open-source Wi-Fi extender with a glassmorphism dashboard. ESP32 firmware built with ESP-IDF.' },
  { name:'mittigrid', lang:'JavaScript', stars:0, forks:0, desc:'Every device you own, one brain — pool the CPUs of all devices on your LAN / Tailscale into one grid. Proof of concept. AGPL-3.0' },
  { name:'leadpilot-whatsapp-ai', lang:'JavaScript', stars:0, forks:0, desc:'WhatsApp AI sales rep — answers leads in seconds, scores them 0-100, escalates hot leads. Cloud API, QR mode, n8n workflow pack and a drag and drop CRM.' },
  { name:'leadforge-ox', lang:'TypeScript', stars:0, forks:0, desc:'LeadForge ox-alpha build — AI lead radar (Maps / Search / Crawl), multi-channel outreach and the DealLock closer CRM.' },
  { name:'mittimotion', lang:'TypeScript', stars:0, forks:0, desc:'Free, local-first motion-graphics video editor for Windows, Linux and Android. Multi-track timeline, media referenced in place, nothing uploaded. AGPL-3.0-or-later' },
  { name:'unibot', lang:'JavaScript', stars:0, forks:0, desc:'Local-first AI worker that researches a niche, builds a sellable PDF/ZIP product, and writes the storefront listing on a schedule. No account, no server.' },
  { name:'agra-aarav15.github.io', lang:'HTML', stars:0, forks:0, desc:'The original portfolio — store and firmware projects, pulled together on GitHub Pages. The first home of this site.', homepage:'https://agra-aarav15.github.io' }
].map(r => ({ ...r, url:`https://github.com/${CONFIG.user}/${r.name}`, pushed:null, created:null, homepage:r.homepage || '', fork:false }));

/* Offline activity, used when the events API can't be reached. */
const FALLBACK_EVENTS = [
  { type:'PushEvent', repo:'mitticloud', at:'2026-12-19T12:44:21Z' },
  { type:'PushEvent', repo:'clipblitz-ai-shorts', at:'2026-12-18T15:05:06Z' },
  { type:'CreateEvent', repo:'unibot', at:'2026-12-18T14:59:39Z' },
  { type:'PushEvent', repo:'leadforge-ox', at:'2026-12-18T10:53:41Z' },
  { type:'PushEvent', repo:'mittigrid', at:'2026-12-18T10:26:54Z' },
  { type:'ReleaseEvent', repo:'Aerolink', at:'2026-12-18T02:01:54Z' }
];

/* =====================================================================
   CASE STUDIES — merged from the archive catalog, shown in the modal
   ===================================================================== */
const CASES = {
  'cfnkurties': {
    id:'cfnkurties', title:'cfnkurties.in', tagline:'A storefront rebuild.', year:'2025',
    categories:['Web','Product'], license:null, repo:null, noDownload:true,
    liveUrl:'https://cfnkurties.in', liveLabel:'Visit the store', art:'store', image:'images/store.jpg',
    story:[
      'cfnkurties.in is a real storefront, not a mockup. The whole visual layer was rebuilt in React and Tailwind, with hosting moved to Oracle Cloud and the delivery path hardened: an Apache proxy in front, UFW locked down, and payloads trimmed for slower mobile connections.',
      'The old setup’s weak point was hosting. The rebuild gave the store a lighter mobile front end and a server I controlled end to end — the UI became more consistent, pages became easier to change, and the proxy and firewall were mine to manage.',
      'Measured on 18 December 2026 with curl, uncompressed transfer sizes: the homepage HTML is 62,327 bytes, but a single load pulls 18 same-origin assets totalling 7,001,043 bytes (6.8 MB) — and 6,094,593 bytes of that (5.8 MB) is three product JPEGs. The markup is lean; the images are where the next round of trimming has to land.'
    ],
    highlights:['Production storefront, live','React + Tailwind rebuild','Oracle Cloud + Cloudflare','Apache reverse proxy','UFW hardening','Mobile payload optimisation','Measured 18 Dec 2026: 62 KB HTML, 6.8 MB assets'],
    stack:['React','Tailwind CSS','Oracle Cloud','Cloudflare','Apache','UFW','Linux']
  },
  'mitticloud': {
    id:'mitticloud', title:'MittiCloud', tagline:'Your drawer-phone is a cloud now.', year:'2026',
    categories:['Tools','Web'], license:'AGPL-3.0', repo:'mitticloud', art:'phone', image:'images/phone.jpg',
    story:[
      'MittiCloud began with a simple question: why rent a cloud when there is a perfectly good phone in the drawer? It turns that phone into a real personal cloud — a photo vault with deduplication, a file server, static site and live Node app hosting, and an actual SSH door for plain SSH clients.',
      'The whole system runs on Node 20, ships as a one-tap Android APK, and installs on a VPS with a single line. The unglamorous parts are treated as features: a persistent notification keeps the server awake, health checks keep it honest, and a 65-test suite checks the plumbing.'
    ],
    highlights:['One-tap Android APK, or a single-line VPS installer','Photo backup with duplicate detection','Hosts static sites and live Node apps','Real SSH access for standard clients','Cloud Mode, wake lock and health checks','65-test suite guarding the whole stack'],
    stack:['Node.js','JavaScript','Next.js','Termux','Android','SSH'],
    release:{ tag:'v0.20.1', name:'MittiCloud v0.20.1', published:'2026-10-17T13:23:22Z', assets:[
      { name:'MittiCloud-v0.20.1.apk', size:86214203, url:'https://github.com/agra-aarav15/mitticloud/releases/download/v0.20.1/MittiCloud-v0.20.1.apk' }
    ]}
  },
  'clipblitz-ai-shorts': {
    id:'clipblitz-ai-shorts', title:'ClipBlitz', tagline:'Long video in. The clips that matter out.', year:'2026',
    categories:['AI','Tools'], license:null, repo:'clipblitz-ai-shorts', art:'video', image:'images/studio.jpg',
    story:[
      'Most auto-clippers slice a long video every thirty seconds and hope. ClipBlitz runs a story pass first, segmenting the episode into self-contained setups, build-ups and payoffs. A drafting pass then finds the tightest cut inside each story, favouring laughter and vocal energy, and snaps edits to sentence boundaries so nothing starts mid-word.',
      'An independent judge reads the final transcript and issues a pass or fail, which feeds a traceable score built from real ratings rather than invented confidence. On top of the cuts sit auto-captions, 9:16 blur-pad framing, a copyright-claim risk report and an optional route to publish on YouTube. It runs locally, with no watermark and no monthly fee.'
    ],
    highlights:['Story-first segmentation, then drafting','Independent LLM judge with pass / fail verdicts','Traceable clip scores from real ratings','Laughter detection and energy-aware cuts','Animated captions and 9:16 blur-pad framing','One-click Windows release with bundled ffmpeg','Phone remote + MCP plugin for agent-driven editing'],
    stack:['Python','LLM tooling','FFmpeg','MCP','YouTube API'],
    release:{ tag:'v5.7.3', name:'ClipBlitz Studio 5.7.3', published:'2026-11-18T17:22:09Z', assets:[
      { name:'ClipBlitzStudio-5.7.3-windows.zip', size:255831019, url:'https://github.com/agra-aarav15/clipblitz-ai-shorts/releases/download/v5.7.3/ClipBlitzStudio-5.7.3-windows.zip' },
      { name:'ClipBlitzStudio-5.7.3-setup.exe', size:183637393, url:'https://github.com/agra-aarav15/clipblitz-ai-shorts/releases/download/v5.7.3/ClipBlitzStudio-5.7.3-setup.exe' },
      { name:'ClipBlitzStudio.apk', size:34680, url:'https://github.com/agra-aarav15/clipblitz-ai-shorts/releases/download/v5.7.3/ClipBlitzStudio.apk' },
      { name:'checksums.txt', size:284, url:'https://github.com/agra-aarav15/clipblitz-ai-shorts/releases/download/v5.7.3/checksums.txt' }
    ]}
  },
  'myraa': {
    id:'myraa', title:'MYRAA', tagline:'A 3D companion with hands on your PC.', year:'2026',
    categories:['AI','Product'], license:'MIT', repo:'MYRAA', art:'companion', image:'images/companion.jpg',
    story:[
      'MYRAA is an attempt to make a desktop companion feel like a presence rather than a chat box. A distributed triple-daemon architecture connects expressive 3D kinematics to real computer control: mouse and keyboard simulation, Playwright browser automation, and developer tool execution.',
      'It is packaged for real people, not just developers: a Windows installer, a portable executable, a universal package and an Android APK. Under the surface she maintains memory and conversation state, then translates intent into supervised actions on the machine she lives on.'
    ],
    highlights:['Expressive 3D companion with motion','Native mouse + keyboard control','Playwright browser automation','58+ PC, IDE and developer tools','Distributed triple-daemon architecture','Episodic memory across sessions','Ships for Windows, Android, macOS and Linux'],
    stack:['JavaScript','Three.js','Playwright','Electron','Android'],
    release:{ tag:'v1.5.0', name:'MYRAA v1.5.0', published:'2026-12-17T15:47:00Z', assets:[
      { name:'MYRAA-Setup-1.5.0.exe', size:112300781, url:'https://github.com/agra-aarav15/MYRAA/releases/download/v1.5.0/MYRAA-Setup-1.5.0.exe' },
      { name:'MYRAA-Portable-1.5.0.exe', size:98181419, url:'https://github.com/agra-aarav15/MYRAA/releases/download/v1.5.0/MYRAA-Portable-1.5.0.exe' },
      { name:'MYRAA-v1.5.0-Windows-Universal-Portable.zip', size:154978027, url:'https://github.com/agra-aarav15/MYRAA/releases/download/v1.5.0/MYRAA-v1.5.0-Windows-Universal-Portable.zip' },
      { name:'SHA256SUMS.txt', size:289, url:'https://github.com/agra-aarav15/MYRAA/releases/download/v1.5.0/SHA256SUMS.txt' }
    ]}
  },
  'aerolink': {
    id:'aerolink', title:'AeroLink', tagline:'A $6 Wi-Fi extender with a glass dashboard.', year:'2026',
    categories:['Hardware','Tools'], license:'MIT', repo:'Aerolink', art:'radio', image:'images/radio.jpg',
    story:[
      'AeroLink is firmware for the ESP32 family that turns a six-dollar board into a capable Wi-Fi range extender. It is written in C on ESP-IDF and managed entirely from a pure-black, frosted-glass dashboard that the board serves itself — no cloud account, no companion app.',
      'The control room covers the things you actually need from a network box: a Wi-Fi scanner, firewall access rules, port forwarding, DHCP reservations and over-the-air updates. It speaks MQTT to Home Assistant with auto-discovery, and supports a wired Ethernet uplink on WT32-ETH01 for a more permanent install.'
    ],
    highlights:['Native ESP32, C5, C6, S2 and S3 support','Self-hosted glassmorphism dashboard','Firewall ACLs and port forwarding','DHCP reservations and OTA updates','Home Assistant over MQTT','Ethernet uplink on WT32-ETH01','Flash packages for every supported board'],
    stack:['C','ESP-IDF','FreeRTOS','ESP32','MQTT','PlatformIO'],
    release:{ tag:'build-26', name:'AeroLink Firmware — Build #26', published:'2026-12-18T02:01:54Z', assets:[
      { name:'aerolink-dashboard.png', size:41873, url:'https://github.com/agra-aarav15/Aerolink/releases/download/build-26/aerolink-dashboard.png' },
      { name:'aerolink-esp32-flash.zip', size:925862, url:'https://github.com/agra-aarav15/Aerolink/releases/download/build-26/aerolink-esp32-flash.zip' },
      { name:'aerolink-esp32.bin', size:1395856, url:'https://github.com/agra-aarav15/Aerolink/releases/download/build-26/aerolink-esp32.bin' },
      { name:'aerolink-esp32c5-flash.zip', size:933387, url:'https://github.com/agra-aarav15/Aerolink/releases/download/build-26/aerolink-esp32c5-flash.zip' },
      { name:'aerolink-esp32c5.bin', size:1509616, url:'https://github.com/agra-aarav15/Aerolink/releases/download/build-26/aerolink-esp32c5.bin' },
      { name:'aerolink-esp32c6-flash.zip', size:938734, url:'https://github.com/agra-aarav15/Aerolink/releases/download/build-26/aerolink-esp32c6-flash.zip' },
      { name:'aerolink-esp32c6.bin', size:1502368, url:'https://github.com/agra-aarav15/Aerolink/releases/download/build-26/aerolink-esp32c6.bin' },
      { name:'aerolink-esp32s2-flash.zip', size:903595, url:'https://github.com/agra-aarav15/Aerolink/releases/download/build-26/aerolink-esp32s2-flash.zip' },
      { name:'aerolink-esp32s2.bin', size:1366368, url:'https://github.com/agra-aarav15/Aerolink/releases/download/build-26/aerolink-esp32s2.bin' },
      { name:'aerolink-esp32s3-flash.zip', size:922024, url:'https://github.com/agra-aarav15/Aerolink/releases/download/build-26/aerolink-esp32s3-flash.zip' },
      { name:'aerolink-esp32s3.bin', size:1406960, url:'https://github.com/agra-aarav15/Aerolink/releases/download/build-26/aerolink-esp32s3.bin' }
    ]}
  },
  'mittigrid': {
    id:'mittigrid', title:'MittiGrid', tagline:'Every device you own, one brain.', year:'2026',
    categories:['AI','Hardware','Tools'], license:'AGPL-3.0', repo:'mittigrid', art:'mesh', image:'images/grid.jpg',
    story:[
      'Every home is hiding a datacenter in plain sight: phones in drawers, laptops that sleep, the old PC by the TV. MittiGrid connects those machines over a LAN or Tailscale mesh and pools their compute so several small devices can carry one large job.',
      'A coordinator generates a llama.cpp tensor-split command from the live pool, while agents join from PCs and Android phones through a one-shot Termux onboarding script. Grid Chat proves it end to end with a real Gemma model, real answers, and tokens-per-second taken directly from the server’s own timings — never invented.'
    ],
    highlights:['Pools compute across LAN or Tailscale','Real llama.cpp + Gemma 3n inference','One-shot Android / Termux onboarding','Live device split per job','Tokens/sec from real server timings','Monochrome dashboard and grid chat'],
    stack:['JavaScript','Node.js','llama.cpp','Tailscale','Termux','Gemma'],
    release:{ tag:'v0.1.0', name:'MittiGrid v0.1.0', published:'2026-12-18T02:00:35Z', assets:[
      { name:'mittigrid-v0.1.0-poc.zip', size:282968, url:'https://github.com/agra-aarav15/mittigrid/releases/download/v0.1.0/mittigrid-v0.1.0-poc.zip' }
    ]}
  },
  'mittimotion': {
    id:'mittimotion', title:'MittiMotion', tagline:'A motion-graphics editor that never uploads your footage.', year:'2026',
    categories:['AI','Product','Tools'], license:'AGPL-3.0-or-later', repo:'mittimotion', art:'video', image:'images/motion.jpg',
    story:[
      'MittiMotion is a free, local-first motion-graphics video editor for Windows, Linux and Android. It runs as an Electron desktop app and a Capacitor build for phones, with a real multi-track timeline — media lanes, a playhead, an inspector and a live preview — instead of a single-clip trimmer.',
      'The design rule is written into the product: media is referenced in place on desktop. Nothing is uploaded or sent anywhere, and there is no account, no server and no subscription. It is built in TypeScript across React 19 and Vite, and the codebase type-checks with tsc --noEmit on every build.',
      'The 0.4.0 release ships a Windows installer and a portable executable, a Linux AppImage and .deb, and an Android APK — the same project as four different packages rather than three separate codebases.'
    ],
    highlights:['Windows, Linux and Android from one codebase','Multi-track timeline with inspector and live preview','Media referenced in place — nothing uploaded','No account, no server, no subscription','TypeScript throughout, checked with tsc --noEmit','Electron desktop and Capacitor Android builds','AGPL-3.0-or-later, released as v0.4.0'],
    stack:['TypeScript','React','Vite','Electron','Capacitor'],
    release:{ tag:'v0.4.0', name:'MittiMotion v0.4.0 (V3 Studio)', published:'2026-12-17T11:05:31Z', assets:[
      { name:'MittiMotion-Setup-0.4.0.exe', size:116776107, url:'https://github.com/agra-aarav15/mittimotion/releases/download/v0.4.0/MittiMotion-Setup-0.4.0.exe' },
      { name:'MittiMotion-0.4.0-win-x64.exe', size:101869417, url:'https://github.com/agra-aarav15/mittimotion/releases/download/v0.4.0/MittiMotion-0.4.0-win-x64.exe' },
      { name:'MittiMotion-0.4.0-android-release.apk', size:6911635, url:'https://github.com/agra-aarav15/mittimotion/releases/download/v0.4.0/MittiMotion-0.4.0-android-release.apk' },
      { name:'MittiMotion-0.4.0-linux-x86_64.AppImage', size:137332198, url:'https://github.com/agra-aarav15/mittimotion/releases/download/v0.4.0/MittiMotion-0.4.0-linux-x86_64.AppImage' },
      { name:'MittiMotion-0.4.0-linux-amd64.deb', size:106582212, url:'https://github.com/agra-aarav15/mittimotion/releases/download/v0.4.0/MittiMotion-0.4.0-linux-amd64.deb' },
      { name:'SHA256SUMS.txt', size:763, url:'https://github.com/agra-aarav15/mittimotion/releases/download/v0.4.0/SHA256SUMS.txt' }
    ]}
  },
  'unibot': {
    id:'unibot', title:'UniBot', tagline:'One idea in. Six agents. A product at the end.', year:'2026',
    categories:['AI','Tools'], license:'MIT', repo:'unibot', art:'network', image:'images/unibot.jpg',
    story:[
      'UniBot is a self-hosted AI worker that runs a business loop on your own machine. You give it a niche; it researches the market, produces a sellable PDF and ZIP, writes the storefront listing, and files the result in a dated outbox folder. There is no account, no signup and no server to log into — it is a folder you double-click, and deleting the folder leaves nothing behind.',
      'The daemon binds to loopback only at 127.0.0.1:4317, keeps its work in a SQLite queue on Node’s built-in node:sqlite, and is built to survive interruption: crash recovery, three retries per task, a UNIQUE key that permits one run per day, and idempotent output so a restarted run does not duplicate yesterday’s product. The test suite covers 68 cases.',
      'It splits the business into six agents — market research, coding, marketing, sales, operations and finance. They are listed here as they actually stand: research, coding, marketing and operations are wired end to end; sales and finance are dashboards and task lists only, with no seller account connected yet.'
    ],
    highlights:['Six-agent loop: research, code, list, write','Runs entirely on your machine — no account or server','Loopback-only API on 127.0.0.1:4317','SQLite queue with crash recovery and 3 retries','One run per day, enforced by a UNIQUE key','68 tests covering the pipeline','Honest status: sales and finance are not wired'],
    stack:['JavaScript','Node.js','SQLite','Ollama','Groq','Gemini']
  },
  'leadpilot-whatsapp-ai': {
    id:'leadpilot-whatsapp-ai', title:'LeadPilot', tagline:'A WhatsApp sales rep that never sleeps.', year:'2026',
    categories:['AI','Product'], license:null, repo:'leadpilot-whatsapp-ai', art:'sales', image:'images/sales.jpg',
    story:[
      'LeadPilot answers every WhatsApp lead in under five seconds, extracts intent, budget and urgency, scores the lead from 0 to 100, and promotes the hot ones. It runs on the official WhatsApp Business Cloud API, a QR-scan mode for instant demos, or an n8n workflow pack.',
      'The interesting engineering is in not dropping a lead: a 30-second timeout, retries with backoff, a repair pass for reasoning models and a graceful fallback reply. Groq is the primary brain with Gemini as failover, while idempotent message handling makes webhook retries harmless. A drag-and-drop kanban dashboard keeps the human loop in charge.'
    ],
    highlights:['AI replies in the lead’s own language','0–100 scoring with auto-promotion at 60','Groq primary + Gemini failover','Meta Cloud API, QR mode and n8n','Drag-and-drop sales kanban','Fallback reply when AI is unavailable'],
    stack:['JavaScript','Node.js','WhatsApp Cloud API','n8n','Groq','Gemini'],
    release:{ tag:'v2.0.0', name:'LeadPilot v2.0.0', published:'2026-09-01T12:19:41Z', assets:[
      { name:'leadpilot-2.0.0-runnable.zip', size:16700541, url:'https://github.com/agra-aarav15/leadpilot-whatsapp-ai/releases/download/v2.0.0/leadpilot-2.0.0-runnable.zip' },
      { name:'leadpilot-2.0.0.zip', size:84209, url:'https://github.com/agra-aarav15/leadpilot-whatsapp-ai/releases/download/v2.0.0/leadpilot-2.0.0.zip' }
    ]}
  },
  'leadforge-ox': {
    id:'leadforge-ox', title:'LeadForge', tagline:'Hunt, reach, close — in one workspace.', year:'2026',
    categories:['AI','Product','Web'], license:null, repo:'leadforge-ox', art:'hero', image:'images/hero.jpg',
    story:[
      'LeadForge is a five-tab pipeline built around real work rather than demo data. Radar hunts from sources that need no keys — an OpenStreetMap business directory, web search, deep website crawls — and pulls out contacts. Every lead is scored 0–99, with one-click enrichment and a site audit that estimates where revenue is leaking.',
      'Outreach turns that research into personalised day 1 / 3 / 7 sequences in English or Hinglish for email, WhatsApp and Instagram. DealLock reads the reply, spots the objection and drafts the next message; when the answer is yes, a digital contract comes out with confetti.'
    ],
    highlights:['Four lead sources, no API keys required','0–99 conversion scoring + enrichment','Site audit with revenue-leak estimate','English and Hinglish outreach sequences','DealLock negotiation copilot','Kanban pipeline with closed-value totals'],
    stack:['TypeScript','Next.js','OpenStreetMap','DuckDuckGo','Gemini']
  },
  'agra-aarav15.github.io': {
    id:'agra-aarav15.github.io', title:'The first home', tagline:'The original portfolio. Still standing.', year:'2026',
    categories:['Web'], license:null, repo:'agra-aarav15.github.io',
    liveUrl:'https://agra-aarav15.github.io', liveLabel:'Visit the original',
    story:[
      'The first portfolio was a small static site pushed to GitHub Pages: an honest home for the projects that existed then. It listed a store, an open-source firmware project and a promise to keep making things.',
      'That page is still live, and its content is the seed for this archive — which reads the public GitHub feed directly, so every repository, including the next one, has a place to live without a rewrite.'
    ],
    highlights:['Static HTML on GitHub Pages','The content seed for this archive','Still live at agra-aarav15.github.io','Kept online as a historical version'],
    stack:['HTML','CSS','JavaScript','GitHub Pages']
  }
};

/* =====================================================================
   HELPERS
   ===================================================================== */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
const store = {
  get(k){ try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v){ try { localStorage.setItem(k, v); } catch {} }
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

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
  refresh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/></svg>'
};

function ago(iso){
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  for (const [sec, name] of [[31536000,'year'],[2592000,'month'],[86400,'day'],[3600,'hour'],[60,'minute']]){
    const v = Math.floor(s / sec);
    if (v >= 1) return `${v} ${name}${v > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

/* =====================================================================
   THEME — black <-> white, switched with a circular reveal
   ===================================================================== */
function applyTheme(next, persist = true){
  root.dataset.theme = next;
  if (persist) store.set('theme', next);
  const m = $('meta[name="theme-color"]'); if (m) m.content = next === 'dark' ? '#000000' : '#ffffff';
  $('#themeBtn').setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  readDot();
}
function themeInit(){
  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark', false);
  const btn = $('#themeBtn');
  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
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
   GITHUB SYNC — live fetch, 10 min cache, offline snapshot as a last resort
   ===================================================================== */
const API_REPOS  = `https://api.github.com/users/${CONFIG.user}/repos?per_page=100&sort=pushed&direction=desc`;
const API_EVENTS = `https://api.github.com/users/${CONFIG.user}/events/public?per_page=12`;
const API_ME     = `https://api.github.com/users/${CONFIG.user}`;
const K_REPOS = `gh-repos:${CONFIG.user}`, K_EVENTS = `gh-events:${CONFIG.user}`, K_PROF = `gh-prof:${CONFIG.user}`;
const REVALIDATE_MS = CONFIG.revalidateSeconds * 1000;
let rateBlockedUntil = 0, rateTimer = 0;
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

const repoSig = list => list.map(r => [r.name, r.pushed, r.stars, r.forks, r.lang, (r.desc || '').slice(0, 90)].join('|')).join('\n');
const normEvents = raw => raw.map(ev => ({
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

/* Always show the last known answer first, then check GitHub and re-render when something changed. */
async function refreshRepos({ force = false, quiet = false } = {}){
  if (!force && Date.now() < rateBlockedUntil){ updateSync({ source: 'rate' }); scheduleRateRetry(); return false; }
  if (!force && Date.now() - revalidated.repos < REVALIDATE_MS) return false;
  revalidated.repos = Date.now();
  try {
    const repos = (await ghJSON(API_REPOS, K_REPOS)).map(normalize);
    const sig = repoSig(repos), at = Date.now();
    if (!current || sig !== lastRepoSig){ current = { repos, source: 'live', at }; render(current); }
    else { current.source = 'live'; current.at = at; updateSync(current); }
    return true;
  } catch (e){
    if (e.rate){
      updateSync({ source: 'rate' }); scheduleRateRetry();
      if (!quiet) toast('GitHub is rate-limiting this network — the page will refresh itself when the limit resets');
    } else if (current){
      updateSync({ source: current.source === 'snapshot' ? 'snapshot' : 'stale', at: current.at });
    }
    return false;
  }
}

async function refreshEvents({ quiet = false } = {}){
  if (Date.now() < rateBlockedUntil) return;
  if (Date.now() - revalidated.events < REVALIDATE_MS) return;
  revalidated.events = Date.now();
  try { renderActivity(normEvents(await ghJSON(API_EVENTS, K_EVENTS)), 'live'); }
  catch (e){
    if (!quiet && e && e.rate) scheduleRateRetry();
    const hit = cacheGet(K_EVENTS);
    if (hit && hit.data) renderActivity(normEvents(hit.data), hit.data.length ? 'cache' : 'live');
  }
}

async function refreshProfile(){
  if (Date.now() < rateBlockedUntil) return;
  try {
    const p = await ghJSON(API_ME, K_PROF);
    const av = $('#profAvatar');
    if (av && p.avatar_url) av.src = p.avatar_url + (p.avatar_url.includes('?') ? '&' : '?') + 's=144';
    const since = $('#profSince');
    if (since && p.created_at) since.textContent = new Date(p.created_at).getFullYear();
    applyStats(p);
  } catch {}
}

function applyStats(p){
  const el = $('#profStats'); if (!el) return;
  const list = current ? visibleRepos(current.repos) : null;
  const repos = list ? list.length : (p && p.public_repos) || 0;
  const bits = [`${repos} public repo${repos === 1 ? '' : 's'}`];
  if (list) bits.push(`${list.reduce((a, r) => a + r.stars, 0)} stars`);
  if (p && typeof p.followers === 'number') bits.push(`${p.followers} followers`);
  el.textContent = bits.join(' · ');
}

async function bootRepos(){
  const hit = cacheGet(K_REPOS);
  if (hit && hit.data){ current = { repos: hit.data.map(normalize), source: 'cache', at: hit.t }; render(current); }
  await refreshRepos();
  if (!current){ current = { repos: SNAPSHOT, source: Date.now() < rateBlockedUntil ? 'rate' : 'snapshot', at: null }; render(current); }
}
async function bootActivity(){
  const hit = cacheGet(K_EVENTS);
  if (hit && hit.data && hit.data.length) renderActivity(normEvents(hit.data), 'cache');
  await refreshEvents({ quiet: true });
  if (!$('#gxActivity').children.length) renderActivity(FALLBACK_EVENTS, 'snapshot');
}
const cleanDesc = s => String(s || '')
  .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
  .replace(/(^|\s):[a-z0-9_+-]+:(?=\s|$)/gi, ' ')
  .replace(/\s+/g, ' ').trim();

function normalize(r){
  const o = OVERRIDES[String(r.name).toLowerCase()] || {};
  return {
    name: r.name, url: r.html_url,
    desc: cleanDesc(r.description) || o.desc || 'No description yet.',
    lang: r.language || null,
    stars: r.stargazers_count || 0, forks: r.forks_count || 0,
    pushed: r.pushed_at || null, created: r.created_at || null,
    homepage: /^https?:\/\//i.test(r.homepage || '') ? r.homepage : '',
    fork: !!r.fork
  };
}
for (const r of SNAPSHOT){ r.desc = cleanDesc(r.desc) || (OVERRIDES[r.name.toLowerCase()] || {}).desc || 'No description yet.'; }

/* The old cache-first loader is gone — refreshRepos() keeps the page live with ETags. */

const visibleRepos = repos => repos
  .filter(r => (CONFIG.showForks || !r.fork) && !CONFIG.hide.map(h => h.toLowerCase()).includes(r.name.toLowerCase()))
  .sort((a, b) => (b.pushed ? Date.parse(b.pushed) : 0) - (a.pushed ? Date.parse(a.pushed) : 0));

const LANG_ABBR = { Python:'Py', JavaScript:'JS', TypeScript:'TS', C:'C', 'C++':'C++', 'C#':'C#', CSS:'CSS', HTML:'HTML', Shell:'Sh', Java:'Jv', Go:'Go', Rust:'Rs', Kotlin:'Kt', Swift:'Sw', PHP:'PHP', Dart:'Dt', Lua:'Lua', Ruby:'Rb', SCSS:'SCSS', Vue:'Vue', Svelte:'Sv', 'Jupyter Notebook':'Nb', Batchfile:'Bat', PowerShell:'PS' };
const abbr = l => l ? (LANG_ABBR[l] || l.slice(0, 2)) : '—';

/* =====================================================================
   GENERATED ART — tiny SVG covers, so the page ships no photographs
   ===================================================================== */
const ART_KIND = {
  store:'store', cfnkurties:'store',
  radio:'signal', aerolink:'signal',
  video:'timeline', clipblitz:'timeline', mittimotion:'timeline',
  companion:'orbit', myraa:'orbit',
  phone:'cloud', mitticloud:'cloud',
  mesh:'network', mittigrid:'network',
  sales:'bars', leadpilot:'bars',
  hero:'radar', leadforge:'radar'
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

function cardHTML(r, i){
  const isNew = r.created && (Date.now() - Date.parse(r.created)) / 864e5 <= CONFIG.newBadgeDays;
  const cs = CASES[String(r.name).toLowerCase()];
  const meta = [];
  if (r.stars) meta.push(`<span class="m">${ICON.star}${r.stars}</span>`);
  if (r.forks) meta.push(`<span class="m">${ICON.fork}${r.forks}</span>`);
  if (r.pushed) meta.push(`<span class="m" data-time="${esc(r.pushed)}">Updated ${ago(r.pushed)}</span>`);
  return `<article class="repo glass fx${i === 0 ? ' is-lead' : ''}" data-tilt="5" data-lang="${esc(r.lang || 'Other')}" style="--d:${(i % 3) * 90}ms">
    <div class="repo__top">
      <span class="repo__badge" title="${esc(r.lang || 'No language detected')}">${esc(abbr(r.lang))}</span>
      ${isNew ? '<span class="repo__new">New</span>' : ''}
      ${r.homepage ? `<a class="repo__site" href="${esc(r.homepage)}" target="_blank" rel="noopener">Live site ${ICON.arrow}</a>` : ''}
    </div>
    <h3 class="repo__name"><a class="repo__link" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a></h3>
    <p class="repo__desc">${esc(r.desc)}</p>
    <div class="repo__meta">${meta.join('')}${cs ? `<button class="repo__case" type="button" data-case="${esc(cs.id)}">Case study ${ICON.chev}</button>` : ''}<span class="repo__go" aria-hidden="true">${ICON.arrow}</span></div>
  </article>`;
}

let current = null, lastRepoSig = '', reveal = null, observeReveal = () => {}, sweepReveal = () => {};
const grid = $('#repoGrid'), filtersEl = $('#filters');

function buildFilters(list){
  const counts = new Map();
  list.forEach(r => { const k = r.lang || 'Other'; counts.set(k, (counts.get(k) || 0) + 1); });
  const langs = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  filtersEl.innerHTML = [`<button class="chip" type="button" aria-pressed="true" data-f="All">All<sup>${list.length}</sup></button>`]
    .concat(langs.map(([l, c]) => `<button class="chip" type="button" aria-pressed="false" data-f="${esc(l)}">${esc(l)}<sup>${c}</sup></button>`)).join('');
}

function buildGrid(list){
  grid.innerHTML = list.map(cardHTML).join('');
  grid.setAttribute('aria-busy', 'false');
  $$('.fx', grid).forEach(observeReveal); sweepReveal();
}

function filterGrid(lang){
  const cards = $$('.repo', grid);
  const first = new Map(cards.map(c => [c, c.getBoundingClientRect()]));
  cards.forEach(c => { c.hidden = !(lang === 'All' || c.dataset.lang === lang); });
  cards.forEach(c => {
    if (c.hidden) return;
    c.classList.add('in');
    if (reduced) return;
    const f = first.get(c), l = c.getBoundingClientRect();
    if (!f.width){
      c.animate([{ opacity: 0, filter: 'blur(14px)', transform: 'scale(.94)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 640, easing: 'cubic-bezier(.16,1,.3,1)' });
    } else {
      const dx = f.left - l.left, dy = f.top - l.top;
      if (dx || dy) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 640, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
  });
}
filtersEl.addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  $$('.chip', filtersEl).forEach(c => c.setAttribute('aria-pressed', String(c === b)));
  filterGrid(b.dataset.f);
});

function countTo(el, target){
  const from = parseInt(el.textContent, 10) || 0;
  if (reduced || from === target){ el.textContent = target; return; }
  const t0 = performance.now(), dur = 1500;
  (function step(now){
    const k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(2, -10 * k);
    el.textContent = Math.round(lerp(from, target, k === 1 ? 1 : e));
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}
function setStat(id, v){
  const el = $('#' + id); el.dataset.target = v;
  if (el.closest('.fx').classList.contains('in')) countTo(el, v);
}

function updateSync(res){
  if (!res) return;
  $('#sync').dataset.state = res.source;
  const at = res.at || (current && current.at);
  const rel = at ? ago(new Date(at).toISOString()) : '';
  $('#syncText').textContent =
      res.source === 'live' ? `Synced with GitHub ${rel}`
    : res.source === 'cache' ? `Synced with GitHub ${rel} · checking for updates`
    : res.source === 'rate' ? rateText()
    : res.source === 'stale' ? `GitHub didn’t answer — showing the copy from ${rel}`
    : res.source === 'snapshot' ? 'Waiting for GitHub — showing the saved copy'
    : `Synced with GitHub ${rel}`;
}

function render(res){
  current = res;
  const list = visibleRepos(res.repos);
  const sig = repoSig(list);
  if (sig !== lastRepoSig){ buildFilters(list); buildGrid(list); lastRepoSig = sig; }
  setStat('statRepos', list.length);
  setStat('statStars', list.reduce((a, r) => a + r.stars, 0));
  setStat('statLangs', new Set(list.map(r => r.lang).filter(Boolean)).size);
  updateLiveLine(list);
  renderMix(list);
  applyStats();
  updateSync(res);
}

$('#refresh').addEventListener('click', async e => {
  const btn = e.currentTarget; if (btn.classList.contains('is-spin')) return;
  btn.classList.add('is-spin'); $('#syncText').textContent = 'Syncing with GitHub';
  const [ok] = await Promise.all([refreshRepos({ force: true }), refreshEvents({ quiet: true }), refreshProfile(), sleep(800)]);
  btn.classList.remove('is-spin');
  if (!ok && Date.now() < rateBlockedUntil) toast('Still rate-limited — auto-retry is already set');
});
setInterval(() => {
  updateSync(current);
  $$('[data-time]').forEach(el => { el.textContent = 'Updated ' + ago(el.dataset.time); });
  $$('[data-ago]').forEach(el => { el.textContent = ago(el.dataset.ago); });
}, 30000);

/* =====================================================================
   LOADER — real progress: fonts, then GitHub, then curtains
   ===================================================================== */
function runLoader(dataPromise){
  const el = $('#loader');
  if (!el) return Promise.resolve();
  if (reduced){ el.remove(); root.classList.remove('is-loading'); root.classList.add('is-ready'); $('.name').classList.add('in'); return Promise.resolve(); }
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
      setTimeout(() => { root.classList.add('is-ready'); $('.name').classList.add('in'); }, 380);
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

/* =====================================================================
   REVEAL — frosted -> in focus, on scroll
   ===================================================================== */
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
    reveal.unobserve(t); pending.delete(t);
  };
  reveal = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) show(en.target); }),
    { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  observeReveal = el => { pending.add(el); reveal.observe(el); };
  /* safety net for fast scrolling: anything at or above the viewport's lower edge is shown */
  sweepReveal = () => {
    if (!pending.size) return;
    const edge = innerHeight * .94;
    [...pending].forEach(el => { if (el.getBoundingClientRect().top < edge) show(el); });
  };
  $$('.fx, [data-split], .contact__title').filter(el => !el.closest('.hero')).forEach(observeReveal);
}

/* =====================================================================
   GLASS — cursor-lit edges and tilt (event delegation, so new cards work)
   ===================================================================== */
function glassFX(){
  if (!finePointer) return;
  let ev = null, queued = false;
  const process = () => {
    queued = false; if (!ev) return;
    const el = ev.target instanceof Element ? ev.target.closest('.glass') : null;
    if (!el) return;
    const r = el.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
    if (finePointer && !reduced && el.dataset.tilt){
      const amp = parseFloat(el.dataset.tilt) || 5;
      el.style.transform = `perspective(1100px) rotateX(${((.5 - y / r.height) * amp).toFixed(2)}deg) rotateY(${((x / r.width - .5) * amp * 1.3).toFixed(2)}deg)`;
    }
  };
  document.addEventListener('pointermove', e => { ev = e; if (!queued){ queued = true; requestAnimationFrame(process); } }, { passive: true });
  document.addEventListener('pointerout', e => {
    const el = e.target instanceof Element ? e.target.closest('[data-tilt]') : null;
    if (el && !el.contains(e.relatedTarget)) el.style.transform = '';
  });
}

function magnets(){
  if (!finePointer || reduced) return;
  $$('[data-magnet]').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate3d(${((e.clientX - r.left - r.width / 2) * .26).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * .34).toFixed(1)}px,0)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

function cursor(){
  if (!finePointer || reduced) return;
  const dot = $('.cur--dot'), ring = $('.cur--ring');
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
    const t = e.target instanceof Element && e.target.closest('a,button,.repo,.panel,.chip');
    ring.classList.toggle('is-link', !!t);
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  root.addEventListener('mouseleave', () => { shown = false; dot.style.opacity = ring.style.opacity = 0; });
}

/* =====================================================================
   REACTIVE TYPE — letters swell toward the cursor (variable font axes)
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
  const setBase = l => { if (l.key !== 'base'){ l.key = 'base'; l.inf = 0; l.el.style.fontVariationSettings = "'wght' 340,'wdth' 100"; } };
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
        const w = Math.round(lerp(310 + wave * 110, 820, e)), wd = Math.round(100 - e * 24);
        const key = w + '|' + wd;
        if (l.key !== key){ l.key = key; l.el.style.fontVariationSettings = `'wght' ${w},'wdth' ${wd}`; }
      });
    }
    dirty = false;
    if (busy) raf = requestAnimationFrame(loop);
  }
  kick();
}

/* =====================================================================
   DOT FIELD — a grid that parts around the cursor and ripples on click
   ===================================================================== */
function field(){
  const cv = $('#field'), ctx = cv.getContext('2d');
  let W, H, dpr, gap, dots = [];
  const mouse = { x: -9999, y: -9999 }, ripples = [];
  const B = 8, bx = [], by = [], br = [];
  for (let i = 0; i < B; i++){ bx.push([]); by.push([]); br.push([]); }
  function build(){
    dpr = Math.min(devicePixelRatio || 1, LOWPOWER ? 1 : 1.5); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gap = W < 700 ? (LOWPOWER ? 34 : 30) : (LOWPOWER ? 46 : 40);
    const cols = Math.ceil(W / gap) + 2, rows = Math.ceil(H / gap) + 3;
    dots = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) dots.push({ hx: c * gap, hy: r * gap, dx: 0, dy: 0, vx: 0, vy: 0 });
  }
  addEventListener('resize', build); build();
  if (!reduced){
    addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    root.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });
    addEventListener('pointerdown', e => { ripples.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (ripples.length > 4) ripples.shift(); }, { passive: true });
  }
  const R = 150, FRAME_MS = LOWPOWER ? 42 : 33;
  function frame(now){
    ctx.clearRect(0, 0, W, H);
    const oy = -((scrollY * .2) % gap) - gap, time = now / 1000;
    for (let i = ripples.length - 1; i >= 0; i--) if (now - ripples[i].t > 2000) ripples.splice(i, 1);
    for (let i = 0; i < B; i++){ bx[i].length = 0; by[i].length = 0; br[i].length = 0; }
    for (const d of dots){
      const wx = d.hx, wy = d.hy + oy;
      let tx = 0, ty = 0, boost = 0;
      const mdx = wx - mouse.x, mdy = wy - mouse.y, md = Math.hypot(mdx, mdy);
      if (md < R){ const f = Math.pow(1 - md / R, 2) * 30; tx += mdx / md * f; ty += mdy / md * f; }
      for (const rp of ripples){
        const a = (now - rp.t) / 1000, rad = a * 560, rdx = wx - rp.x, rdy = wy - rp.y, rd = Math.hypot(rdx, rdy) || 1, dr = Math.abs(rd - rad);
        if (dr < 70){ const k = (1 - dr / 70) * (1 - a / 2); tx += rdx / rd * k * 26; ty += rdy / rd * k * 26; boost += k; }
      }
      d.vx += (tx - d.dx) * .12; d.vy += (ty - d.dy) * .12; d.vx *= .78; d.vy *= .78; d.dx += d.vx; d.dy += d.vy;
      const prox = Math.pow(clamp(1 - md / (R * 1.35), 0, 1), 2);
      const wave = Math.sin(time * .8 + (wx + wy) * .011) * .5 + .5;
      const alpha = clamp(.16 + wave * .06 + prox * .7 + boost * .5, 0, 1);
      const b = Math.min(B - 1, (alpha * (B - 1) + .5) | 0);
      bx[b].push(wx + d.dx); by[b].push(wy + d.dy); br[b].push(.9 + prox * 1.7 + boost * 1.6);
    }
    ctx.fillStyle = `rgb(${dotRGB})`;
    for (let b = 0; b < B; b++){
      const n = bx[b].length; if (!n) continue;
      ctx.globalAlpha = Math.max(.05, b / (B - 1));
      ctx.beginPath();
      for (let i = 0; i < n; i++){ const x = bx[b][i], y = by[b][i], r = br[b][i]; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832); }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (reduced){ frame(0); addEventListener('resize', () => frame(0)); return; }
  let last = -1e9;
  (function loop(now){
    if (!document.hidden && now - last >= FRAME_MS){ last = now; frame(now); }
    requestAnimationFrame(loop);
  })(performance.now());
}

/* =====================================================================
   SPHERE — a frosted globe of dots that follows the cursor
   ===================================================================== */
function sphere(){
  const cv = $('#sphere'), ctx = cv.getContext('2d');
  const N = LOWPOWER ? 240 : 340, pts = [], ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++){ const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i; pts.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
  let S = 0, dpr = 1, rotY = 0, rotX = -.32, tX = 0, tY = 0, spin = 0, lastScroll = scrollY, sat = 0, vis = true;
  const B = 8, bx = [], by = [], br = [];
  for (let i = 0; i < B; i++){ bx.push([]); by.push([]); br.push([]); }
  function size(){ dpr = Math.min(devicePixelRatio || 1, LOWPOWER ? 1 : 1.5); S = cv.clientWidth; cv.width = cv.height = Math.round(S * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(cv);
  if (!reduced) addEventListener('pointermove', e => { tY = (e.clientX / innerWidth - .5) * 1.1; tX = (e.clientY / innerHeight - .5) * .6; }, { passive: true });
  function frame(){
    ctx.clearRect(0, 0, S, S);
    const dy = scrollY - lastScroll; lastScroll = scrollY; spin = lerp(spin, clamp(dy * .0012, -.05, .05), .1);
    if (!reduced) rotY += .0024 + spin;
    const ry = rotY + tY, rx = rotX + tX;
    const cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx);
    const R = S * .39, c = S / 2, sz = S / 480 + .4;
    for (let i = 0; i < B; i++){ bx[i].length = 0; by[i].length = 0; br[i].length = 0; }
    for (const p of pts){
      const x1 = p[0] * cY + p[2] * sY, z1 = -p[0] * sY + p[2] * cY;
      const y2 = p[1] * cX - z1 * sX, z2 = p[1] * sX + z1 * cX;
      const k = 1 / (1 - z2 * .26), depth = (z2 + 1) / 2;
      const b = Math.min(B - 1, (depth * (B - 1) + .5) | 0);
      bx[b].push(c + x1 * R * k); by[b].push(c + y2 * R * k); br[b].push((.55 + depth * 1.45) * sz);
    }
    ctx.fillStyle = `rgb(${dotRGB})`;
    for (let b = 0; b < B; b++){
      const n = bx[b].length; if (!n) continue;
      ctx.globalAlpha = .1 + (b / (B - 1)) * .8;
      ctx.beginPath();
      for (let i = 0; i < n; i++){ const x = bx[b][i], y = by[b][i], r = br[b][i]; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832); }
      ctx.fill();
    }
    ctx.globalAlpha = .22; ctx.strokeStyle = `rgb(${dotRGB})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(c, c, R * 1.22, R * .36, -.32, 0, 6.2832); ctx.stroke();
    sat += reduced ? 0 : .012;
    const sx = Math.cos(sat) * R * 1.22, sy = Math.sin(sat) * R * .36, ca = Math.cos(-.32), sa = Math.sin(-.32);
    ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(c + sx * ca - sy * sa, c + sx * sa + sy * ca, 3.4, 0, 6.2832); ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (reduced){ frame(); addEventListener('resize', frame); return; }
  (function loop(){ if (vis && !document.hidden) frame(); requestAnimationFrame(loop); })();
}

/* =====================================================================
   SCROLL — progress, hero defocus, statement highlight, active section
   ===================================================================== */
function scrollInit(){
  const progress = $('#progress'), heroWrap = $('#heroWrap'), sphereWrap = $('#sphereWrap'), st = $('#statement');
  const text = st.textContent.trim().replace(/\s+/g, ' ');
  st.setAttribute('aria-label', text);
  st.innerHTML = text.split(' ').map(w => `<span class="w" aria-hidden="true">${esc(w)}</span>`).join(' ');
  const words = $$('.w', st);

  const lite = LOWPOWER || !finePointer;
  let heroBlur = -1;
  function onScroll(){
    sweepReveal();
    const y = scrollY, vh = innerHeight, max = root.scrollHeight - vh;
    progress.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1).toFixed(4) : 0})`;
    if (!reduced && y < vh * 1.2){
      const k = clamp(y / (vh * .75), 0, 1);
      heroWrap.style.opacity = Math.max(0, 1 - k * 1.05).toFixed(3);
      if (!lite){
        const bl = k > .04 ? Math.round(k * 12) : 0;
        if (bl !== heroBlur){ heroBlur = bl; heroWrap.style.filter = bl ? `blur(${bl}px)` : ''; }
        heroWrap.style.transform = `translate3d(0,${(y * .14).toFixed(1)}px,0)`;
        sphereWrap.style.transform = `translate3d(0,${(y * .3).toFixed(1)}px,0) scale(${(1 - k * .12).toFixed(3)})`;
      }
      sphereWrap.style.opacity = Math.max(0, 1 - k * 1.05).toFixed(3);
    }
    if (!reduced){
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

  /* nav indicator */
  const links = $$('#navLinks a'), ind = $('#navInd'); let active = null;
  function moveInd(a){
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
  ['profile', 'work', 'projects', 'stack', 'contact'].forEach(id => so.observe(document.getElementById(id)));
  new IntersectionObserver(es => { if (es[0].isIntersecting) setActive(null); }, { rootMargin: '-40% 0px -40% 0px' }).observe($('#top'));
}

/* =====================================================================
   MENU (mobile)
   ===================================================================== */
function menuInit(){
  const btn = $('#menuBtn'), menu = $('#menu');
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
   STACK — expanding panels + pills that push away from the cursor
   ===================================================================== */
function panels(){
  const list = $$('.panel');
  const open = p => list.forEach(x => { const on = x === p; x.classList.toggle('is-open', on); x.setAttribute('aria-expanded', String(on)); });
  list.forEach(p => {
    p.addEventListener('click', () => open(p));
    p.addEventListener('focus', () => open(p));
    if (finePointer) p.addEventListener('pointerenter', () => open(p));
  });
  open(list[0]);
}

function pills(){
  const box = $('#pills'), els = $$('.pill', box);
  if (reduced || !finePointer){ box.classList.add('is-static'); return; }
  const GAP = 12; let items = [], W = 0, ptr = null, vis = false, raf = 0;
  function layout(){
    W = box.clientWidth;
    items = els.map((el, i) => ({ el, w: el.offsetWidth, h: el.offsetHeight, x: items[i] ? items[i].x : 0, y: items[i] ? items[i].y : 0, placed: !!items[i], hx: 0, hy: 0, vx: 0, vy: 0 }));
    const rows = [[]]; let cur = 0;
    items.forEach(it => { if (cur + it.w > W && rows[rows.length - 1].length){ rows.push([]); cur = 0; } rows[rows.length - 1].push(it); cur += it.w + GAP; });
    const rh = items[0].h + GAP, total = rows.length * rh - GAP, H = Math.max(total + 100, 250);
    box.style.height = H + 'px';
    let y = (H - total) / 2;
    rows.forEach(row => {
      const rw = row.reduce((a, b) => a + b.w, 0) + GAP * (row.length - 1); let x = (W - rw) / 2;
      row.forEach(it => { it.hx = x; it.hy = y; if (!it.placed){ it.x = x; it.y = y; } x += it.w + GAP; });
      y += rh;
    });
  }
  function frame(now){
    raf = 0; if (!vis) return;
    const t = now / 1000;
    items.forEach((it, i) => {
      if (ptr){
        const dx = it.x + it.w / 2 - ptr.x, dy = it.y + it.h / 2 - ptr.y, d = Math.hypot(dx, dy) || 1;
        if (d < 180){ const f = Math.pow(1 - d / 180, 2) * 2.8; it.vx += dx / d * f; it.vy += dy / d * f; }
      }
      it.vx += (it.hx - it.x) * .045; it.vy += (it.hy + Math.sin(t * .9 + i * 1.3) * 3 - it.y) * .045;
      it.vx *= .84; it.vy *= .84; it.x += it.vx; it.y += it.vy;
      it.el.style.transform = `translate3d(${it.x.toFixed(2)}px,${it.y.toFixed(2)}px,0) rotate(${(it.vx * 1.2).toFixed(2)}deg)`;
    });
    raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(frame); }, { rootMargin: '120px' }).observe(box);
  box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); ptr = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  box.addEventListener('pointerleave', () => { ptr = null; });
  layout();
  let lastW = box.clientWidth;
  addEventListener('resize', () => { if (box.clientWidth !== lastW){ lastW = box.clientWidth; layout(); } });
  if (document.fonts) document.fonts.ready.then(layout);
}

/* =====================================================================
   CONTACT
   ===================================================================== */
function contact(){
  const btn = $('#copyEmail'), label = $('#copyLabel'); let timer;
  btn.addEventListener('click', async () => {
    await copyText(btn.dataset.email);
    label.textContent = 'Copied'; toast('Email copied to clipboard');
    clearTimeout(timer); timer = setTimeout(() => { label.textContent = 'Copy email'; }, 1800);
  });
  $('#year').textContent = new Date().getFullYear();
}

/* =====================================================================
   TOASTS & CLIPBOARD
   ===================================================================== */
function toast(msg){
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast glass';
  el.innerHTML = `${ICON.check}<span>${esc(msg)}</span>`;
  box.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 480); }, 2400);
}
async function copyText(text){
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} ta.remove();
    return ok;
  }
}

/* =====================================================================
   CLOCK — India time, always
   ===================================================================== */
function clock(){
  const k = $('#paletteKbd');
  if (k && !/mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)) k.textContent = 'Ctrl K';
  const el = $('#clockText'); if (!el) return;
  const fmt = new Intl.DateTimeFormat('en-IN', { timeZone:'Asia/Kolkata', hour:'2-digit', minute:'2-digit', hour12:false });
  const tick = () => { el.textContent = fmt.format(new Date()) + ' IST'; };
  tick(); setInterval(tick, 15000);
}

/* =====================================================================
   FORMATTERS
   ===================================================================== */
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
   CASE STUDY MODAL
   ===================================================================== */
let openCaseId = null, lastFocus = null;
const modalEl = $('#modal'), modalBody = $('#modalBody');

async function fetchRelease(repo){
  const key = `gh-rel:${repo}`;
  try { const c = JSON.parse(store.get(key) || 'null'); if (c && Date.now() - c.t < 600000) return c.rel; } catch {}
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 8000);
    const res = await fetch(`https://api.github.com/repos/${CONFIG.user}/${repo}/releases/latest`, { headers:{ Accept:'application/vnd.github+json' }, signal:ctl.signal });
    clearTimeout(to);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const j = await res.json();
    const rel = { tag:j.tag_name, name:j.name || j.tag_name, published:j.published_at, assets:(j.assets || []).map(a => ({ name:a.name, size:a.size, url:a.browser_download_url })) };
    store.set(key, JSON.stringify({ t:Date.now(), rel }));
    return rel;
  } catch { return null; }
}

function caseLinks(c){
  const bits = [];
  if (c.repo) bits.push(`<a class="btn btn--glass" href="https://github.com/${CONFIG.user}/${c.repo}" target="_blank" rel="noopener"><span>View on GitHub</span>${ICON.arrow}</a>`);
  if (c.liveUrl) bits.push(`<a class="btn btn--glass" href="${esc(c.liveUrl)}" target="_blank" rel="noopener"><span>${esc(c.liveLabel || 'Open live site')}</span>${ICON.arrow}</a>`);
  if (c.release && c.release.assets && c.release.assets.length){
    const main = c.release.assets.find(a => !/\.txt$/i.test(a.name)) || c.release.assets[0];
    bits.push(`<a class="btn btn--solid" href="${esc(main.url)}" target="_blank" rel="noopener"><span>Download latest</span>${ICON.down}</a>`);
  }
  return bits.join('');
}

function renderCases(){
  const c = CASES[openCaseId]; if (!c) return;
  const hasDl = !!(c.repo && c.release && c.release.assets && c.release.assets.length);
  const live = current && current.repos ? current.repos.find(r => r.name.toLowerCase() === String(c.repo || '\u0000').toLowerCase()) : null;
  const lang = live ? live.lang : null;
  const meta = `<div class="case__meta"><span>${esc(c.year)}</span>${c.categories.map(x => `<span>${esc(x)}</span>`).join('')}${c.license ? `<span>${esc(c.license)}</span>` : ''}</div>`;
  const head = (c.art || c.image)
    ? `<div class="case__hero">${c.art ? `<span class="art" aria-hidden="true">${art(c.art)}</span>` : ''}${c.image ? `<img src="${esc(c.image)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</div>
       <header class="case__head">
         <h3 class="case__title">${esc(c.title)}</h3>
         <p class="case__tag">${esc(c.tagline)}</p>
         ${meta}
       </header>`
    : `<header class="case__head case__head--flat">
         <h3 class="case__title">${esc(c.title)}</h3>
         <p class="case__tag">${esc(c.tagline)}</p>
         ${meta}
       </header>`;
  const overview = `
    <div id="caseTab-overview" class="case__grid" role="tabpanel">
      <div class="case__story">${c.story.map(p => `<p>${esc(p)}</p>`).join('')}</div>
      <div class="case__col">
        <section><div class="case__relhead"><h4>Highlights</h4></div><ul class="case__hl">${c.highlights.map(h => `<li>${ICON.check}<span>${esc(h)}</span></li>`).join('')}</ul></section>
        <section>
          <div class="case__relhead"><h4>Spec sheet</h4></div>
          <dl class="case__spec">
            <div><dt>Year</dt><dd>${esc(c.year)}</dd></div>
            ${lang ? `<div><dt>Language</dt><dd>${esc(lang)}</dd></div>` : ''}
            <div><dt>License</dt><dd>${esc(c.license || '—')}</dd></div>
            <div><dt>Kind</dt><dd>${esc(c.categories.join(' · '))}</dd></div>
          </dl>
          <ul class="case__stack">${c.stack.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
        </section>
      </div>
    </div>`;
  const rel = c.release;
  const clone = c.repo ? `git clone https://github.com/${CONFIG.user}/${c.repo}.git` : '';
  const downloads = hasDl ? `
    <div id="caseTab-downloads" class="case__rel" role="tabpanel" hidden>
      <div class="case__relhead"><h4>${esc(rel.name || rel.tag)}</h4><span>${rel.published ? 'Published ' + fmtDate(rel.published) : ''}</span></div>
      ${rel.assets.map(a => `
        <div class="case__relrow">${ICON.box}<div><b>${esc(a.name)}</b><span>${fmtBytes(a.size)}</span></div>
          <a href="${esc(a.url)}" target="_blank" rel="noopener" aria-label="Download ${esc(a.name)}">${ICON.down}</a></div>`).join('')}
      <p class="case__note">Assets come straight from GitHub Releases — the list refreshes itself when a release changes.</p>
      ${clone ? `<div class="case__clone"><code>${esc(clone)}</code><button type="button" data-copy="${esc(clone)}">Copy</button></div>` : ''}
      ${c.repo ? `<div><a class="case__all" href="https://github.com/${CONFIG.user}/${c.repo}/releases" target="_blank" rel="noopener">All releases on GitHub</a></div>` : ''}
    </div>` : '';
  const tabs = `<div class="case__tabs" role="tablist">
      <button class="case__tab" type="button" role="tab" aria-selected="true" data-tab="overview">Overview</button>
      ${hasDl ? '<button class="case__tab" type="button" role="tab" aria-selected="false" data-tab="downloads">Downloads</button>' : ''}
    </div>`;
  const links = caseLinks(c);
  modalBody.innerHTML = `${head}<div class="case__body">${tabs}${overview}${downloads}${links ? `<div class="case__cta">${links}</div>` : ''}</div>`;
  modalBody.scrollTop = 0;
}

function switchTab(name){
  $$('.case__tab', modalBody).forEach(t => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
  const ov = $('#caseTab-overview', modalBody), dl = $('#caseTab-downloads', modalBody);
  if (ov) ov.hidden = name !== 'overview';
  if (dl) dl.hidden = name !== 'downloads';
}

function openCase(id){
  const c = CASES[id]; if (!c) return;
  if (!modalEl.classList.contains('is-open')) lastFocus = document.activeElement;
  openCaseId = id;
  renderCases();
  modalEl.classList.add('is-open'); modalEl.setAttribute('aria-hidden', 'false');
  root.classList.add('is-lock');
  const x = $('.modal__x', modalEl); if (x) x.focus({ preventScroll:true });
  if (c.repo && !c.noDownload){
    fetchRelease(c.repo).then(rel => {
      if (!rel || openCaseId !== id) return;
      const changed = !c.release || c.release.tag !== rel.tag;
      c.release = rel;
      if (changed && openCaseId === id) renderCases();
    });
  }
}
function closeCase(){
  if (!openCaseId) return;
  openCaseId = null;
  modalEl.classList.remove('is-open'); modalEl.setAttribute('aria-hidden', 'true');
  root.classList.remove('is-lock');
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll:true });
  lastFocus = null;
}
function caseStudies(){
  document.addEventListener('click', e => {
    const opener = e.target.closest('[data-case]');
    if (opener){ e.preventDefault(); openCase(opener.dataset.case); return; }
    if (e.target.closest('#modal [data-close]')){ closeCase(); return; }
    const cp = e.target.closest('#modal [data-copy]');
    if (cp){ copyText(cp.dataset.copy).then(ok => toast(ok ? 'Clone command copied' : 'Copy failed')); return; }
    const tab = e.target.closest('.case__tab');
    if (tab) switchTab(tab.dataset.tab);
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && openCaseId && !$('#palette').classList.contains('is-open')) closeCase();
  });
}

/* =====================================================================
   ACTIVITY + LANGUAGE MIX
   ===================================================================== */
let latestEv = null, latestEvSource = '';
function eventVerb(ev){
  if (ev.type === 'PushEvent'){
    const n = ev.commits || 1;
    return `pushed ${n} commit${n === 1 ? '' : 's'}`;
  }
  if (ev.type === 'PullRequestEvent'){
    if (ev.merged) return 'merged a pull request';
    if (ev.action === 'closed') return 'closed a pull request';
    if (ev.action === 'reopened') return 'reopened a pull request';
    return 'opened a pull request';
  }
  if (ev.type === 'IssuesEvent') return `${ev.action || 'opened'} an issue`;
  return {
    CreateEvent:'was created', WatchEvent:'was starred', ForkEvent:'was forked',
    ReleaseEvent:'released a new version', DeleteEvent:'was cleaned up'
  }[ev.type] || 'had activity';
}
function eventPhrase(ev){
  const name = String(ev.repo || '').split('/').pop();
  if (ev.type === 'PushEvent'){
    const n = ev.commits || 1;
    return `pushed ${n} commit${n === 1 ? '' : 's'} to ${name}`;
  }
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
    if (latestEvSource === 'snapshot'){
      /* Not live: say so plainly, and date the snapshot instead of letting
         "2 months ago" read like current activity. */
      const d = fmtDate(latestEv.at);
      el.textContent = `Snapshot (${d ? `saved ${d}` : 'saved earlier'}): ${eventPhrase(latestEv)} — waiting for GitHub`;
      return;
    }
    el.textContent = `Latest on GitHub: ${eventPhrase(latestEv)} · ${ago(latestEv.at)}`;
    return;
  }
  const repos = list || (current ? visibleRepos(current.repos) : []);
  const top = [...repos].filter(r => r.pushed).sort((a, b) => Date.parse(b.pushed) - Date.parse(a.pushed))[0];
  el.textContent = top ? `Latest on GitHub: pushed to ${top.name} · ${ago(top.pushed)}` : `${repos.length} projects on GitHub`;
}
function renderActivity(list, source){
  const box = $('#gxActivity'); if (!box) return;
  const sorted = [...(list || [])].sort((a, b) => Date.parse(b.at || 0) - Date.parse(a.at || 0));
  latestEv = sorted.find(ev => ev.type === 'PushEvent' || ev.type === 'PullRequestEvent') || null;
  latestEvSource = source || '';
  box.innerHTML = sorted.slice(0, 6).map(ev => {
    const name = String(ev.repo).split('/').pop();
    return `<div class="gx__row"><i aria-hidden="true"></i><a href="https://github.com/${esc(ev.repo)}" target="_blank" rel="noopener">${esc(name)}</a><em>${esc(eventVerb(ev))}</em><time data-ago="${esc(ev.at)}">${ago(ev.at)}</time></div>`;
  }).join('') || '<div class="gx__row"><em>No public activity yet.</em></div>';
  const when = $('#gxWhen');
  if (when) when.textContent = (source === 'live' || source === 'cache') ? 'live from GitHub' : 'saved copy';
  updateLiveLine();
}
/* activity now flows through refreshEvents() in the GitHub sync block — no cache-first loader here */
function renderMix(list){
  const box = $('#gxMix'); if (!box) return;
  const counts = new Map();
  list.forEach(r => { const k = r.lang || 'Other'; counts.set(k, (counts.get(k) || 0) + 1); });
  const rows = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 7);
  const max = rows.length ? rows[0][1] : 1;
  box.innerHTML = rows.map(([l, c], i) =>
    `<div class="gx__bar" style="--w:${(c / max).toFixed(3)};--o:${Math.max(.45, .95 - i * .1).toFixed(2)}"><b>${esc(l)}</b><span class="t"><i></i></span><span>${c} repo${c === 1 ? '' : 's'}</span></div>`
  ).join('') || '<div class="gx__bar"><b>Waiting for GitHub…</b><span class="t"><i></i></span><span>0</span></div>';
  const note = $('#gxMixNote');
  if (note) note.textContent = `${list.length} repositor${list.length === 1 ? 'y' : 'ies'} · by primary language`;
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
  Object.values(CASES).forEach(c => items.push({ kind:'Case study', icon:ICON.box, title:c.title, sub:c.tagline, run:() => openCase(c.id) }));
  [
    ['GitHub profile', 'github.com/agra-aarav15', 'https://github.com/agra-aarav15'],
    ['LinkedIn', 'aarav-agrawal-86a3553bb', 'https://www.linkedin.com/in/aarav-agrawal-86a3553bb/'],
    ['Instagram', 'agrawalaarav_1', 'https://www.instagram.com/agrawalaarav_1/'],
    ['X', 'aarav_4261', 'https://x.com/aarav_4261'],
    ['cfnkurties.in', 'A storefront rebuild', 'https://cfnkurties.in'],
    ['ClipBlitz studio', 'Download v5.7.3 for Windows', 'https://github.com/agra-aarav15/clipblitz-ai-shorts/releases/latest'],
    ['MittiCloud APK', 'Install the latest Android build', 'https://github.com/agra-aarav15/mitticloud/releases/latest'],
    ['AeroLink firmware', 'Flash packages for every board', 'https://github.com/agra-aarav15/Aerolink/releases/latest'],
    ['MYRAA builds', 'Windows installer, portable and Android', 'https://github.com/agra-aarav15/MYRAA/releases/latest']
  ].forEach(([t, s, url]) => items.push({ kind:'Link', icon:ICON.arrow, title:t, sub:s, run:() => window.open(url, '_blank', 'noopener') }));
  items.push({ kind:'Action', icon:ICON.mail, title:'Copy email', sub:'aarya121411@gmail.com', run:() => copyText('aarya121411@gmail.com').then(ok => toast(ok ? 'Email copied to clipboard' : 'Copy failed')) });
  items.push({ kind:'Action', icon:ICON.sun, title:'Toggle theme', sub:'Switch between black and white', run:() => $('#themeBtn').click() });
  items.push({ kind:'Action', icon:ICON.refresh, title:'Refresh GitHub data', sub:'Force a fresh pull from the API', run:() => $('#refresh').click() });
  items.push({ kind:'Action', icon:ICON.check, title:'Back to top', sub:'Return to the hero', run:() => { location.hash = '#top'; } });
  return items;
}
const PALETTE_ITEMS = paletteItems();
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
  paletteInput.value = ''; paletteSel = 0; renderPalette();
  setTimeout(() => paletteInput.focus(), 60);
}
function closePalette(){
  paletteOpen = false;
  paletteEl.classList.remove('is-open'); paletteEl.setAttribute('aria-hidden', 'true');
}
function paletteRun(i){
  const it = paletteResults[i]; if (!it) return;
  closePalette(); it.run();
}
function palette(){
  $('#paletteBtn').addEventListener('click', () => paletteOpen ? closePalette() : openPalette());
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
   BOOT
   ===================================================================== */
themeInit(); readDot(); paintArt();
revealInit();
scrollInit();
menuInit();
panels();
contact();
glassFX();
magnets();
cursor();
reactiveType();
field();
sphere();
pills();
clock();
palette();
caseStudies();

const dataPromise = Promise.allSettled([ bootRepos(), bootActivity(), refreshProfile() ]);
runLoader(dataPromise);
/* keep it live while the page stays open, and re-check when the visitor comes back to the tab */
setInterval(() => { if (!document.hidden){ refreshRepos(); refreshEvents(); } }, CONFIG.autoRefreshMinutes * 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden){ refreshRepos(); refreshEvents(); } });
setTimeout(() => { root.classList.add('is-ready'); $('.name').classList.add('in'); root.classList.remove('is-loading'); }, 12000); // safety net
})();
