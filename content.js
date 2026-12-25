/* ------------------------------------------------------------------
   Your words live in this file. Edit freely.
   Versions, download files, dates, stars and new repositories come
   from data.js, which the GitHub Action rewrites on its own.

   Projects with "featured: true" become the five Selected work cards,
   in the order they appear below. Repositories listed in "hide" are
   never shown in the GitHub grid.
------------------------------------------------------------------- */
window.PORTFOLIO_CONTENT = {
  owner: 'agra-aarav15',

  person: {
    name: 'Aarav Agrawal',
    location: 'India',
    email: 'aarya121411@gmail.com',
    phone: '+917007943861',
    since: 2025,
    links: {
      GitHub: 'https://github.com/agra-aarav15',
      LinkedIn: 'https://www.linkedin.com/in/aarav-agrawal-86a3553bb/',
      Instagram: 'https://www.instagram.com/agrawalaarav_1/',
      X: 'https://x.com/aarav_4261'
    }
  },

  about: 'I got into code because I wanted to know how things on a screen work. Now I make AI tools, small self-hosted systems and ESP32 firmware, and I want as much of it as possible to stay free.',

  hide: ['agra-aarav15'],

  projects: [
    {
      id: 'lowkey', title: 'LowKey 3D', lang: 'JavaScript', year: 2026,
      tagline: 'Websites, automation and creative work for businesses.',
      summary: 'LowKey now operates as LowKey Business Solutions: a Nigeria × India studio building custom websites, practical business automation and creative work.',
      story: ['LowKey brings web development, automation and creative work into one small studio. The current site leads with real projects and a custom-build service for businesses.', 'Originally listed here as LowKey 3D, the studio now works as LowKey Business Solutions. Explore the current site for its work, services and contact details.'],
      points: ['Custom business websites', 'Business automation', 'Creative design'],
      stack: ['JavaScript', 'HTML', 'CSS'], cats: ['Web'], noDownload: true,
      action: {kind: 'live', label: 'Explore LowKey', href: '/lowkey/'},
      live: {url: '/lowkey/', label: 'Explore LowKey'}
    },
    {
      id: 'cfnkurties', title: 'cfnkurties.in', featured: true, image: 'cfn', status: 'Live site offline', lang: 'JavaScript',
      year: 2025, meta: '2025 · storefront', preview: 'cfnkurties.in',
      noDownload: true,
      tagline: 'A production storefront, rebuilt end to end.',
      summary: 'Full visual and infrastructure overhaul for a production e-commerce store. Rebuilt in React and Tailwind, moved to Oracle Cloud, hardened Apache and UFW, and slimmed payloads for mobile.',
      story: [
        'cfnkurties.in is a real storefront, not a mockup. The whole visual layer was rebuilt in React and Tailwind, with hosting moved to Oracle Cloud and the delivery path hardened: an Apache proxy in front, UFW locked down, and payloads trimmed for slower mobile connections.',
        'The old setup’s weak point was hosting. The rebuild gave the store a lighter mobile front end and a server I controlled end to end — the UI became more consistent, pages became easier to change, and the proxy and firewall were mine to manage.',
        'The live storefront is currently unavailable. This case study records the React and Tailwind rebuild and the hosting work; a live preview is not available.'
      ],
      points: [
        'Production storefront',
        'React + Tailwind rebuild',
        'Oracle Cloud + Cloudflare',
        'Apache reverse proxy',
        'UFW hardening',
        'Mobile payload optimisation'
      ],
      highlights: [
        'Production storefront',
        'React + Tailwind rebuild',
        'Oracle Cloud + Cloudflare',
        'Apache reverse proxy',
        'UFW hardening',
        'Mobile payload optimisation'
      ],
      tags: ['React', 'Tailwind', 'OCI', 'Ubuntu', 'MySQL'],
      stack: ['React', 'Tailwind CSS', 'Oracle Cloud', 'Cloudflare', 'Apache', 'UFW', 'Linux'],
      cats: ['Web', 'Product'],
      note: 'The live storefront is offline. The previous Oracle Cloud VM is unavailable.'
    },
    {
      repo: 'Aerolink', title: 'AeroLink', featured: true, image: 'aerolink',
      year: 2026, meta: '2026 · firmware · MIT', preview: '192.168.4.1',
      tagline: 'A cheap ESP32 board becomes a Wi-Fi extender.',
      summary: 'Open-source range-extender firmware written in C on ESP-IDF. The board serves its own frosted-glass dashboard, so there is no app to install and no cloud account.',
      story: [
        'AeroLink is firmware for the ESP32 family that turns a cheap board into a capable Wi-Fi range extender. It is written in C on ESP-IDF and managed entirely from a frosted-glass dashboard that the board serves itself — no cloud account and no companion app.',
        'The control room covers the things you actually need from a network box: a Wi-Fi scanner, firewall access rules, port forwarding, DHCP reservations and over-the-air updates. It speaks MQTT to Home Assistant with auto-discovery, and builds cover ESP32, S2, S3, C5 and C6 boards.'
      ],
      points: [
        'Network scanner, firewall rules, port forwarding and DHCP reservations',
        'Over-the-air updates from the dashboard',
        'Home Assistant support over MQTT',
        'Builds for ESP32, S2, S3, C5 and C6'
      ],
      highlights: [
        'Native builds for ESP32, S2, S3, C5 and C6',
        'Self-hosted frosted-glass dashboard',
        'Firewall ACLs and port forwarding',
        'DHCP reservations and OTA updates',
        'Home Assistant over MQTT',
        'Flash packages for every board'
      ],
      steps: [
        'Pick your board under Downloads and get its flash package.',
        'Unzip it and flash the files at the addresses shown for your board.',
        'Join the AeroLink Wi-Fi network and open 192.168.4.1.'
      ],
      tags: ['C', 'ESP-IDF', 'FreeRTOS', 'MQTT', 'PlatformIO'],
      stack: ['C', 'ESP-IDF', 'ESP32', 'FreeRTOS', 'MQTT', 'PlatformIO'],
      cats: ['Hardware'],
      flash: true
    },
    {
      repo: 'clipblitz-ai-shorts', title: 'ClipBlitz', featured: true, image: 'clipblitz',
      year: 2026, meta: '2026 · studio · AI video', preview: 'ClipBlitz Studio',
      tagline: 'One long video in. The clips that matter out.',
      summary: 'A self-hosted clipping studio. Give it a podcast, interview or stream and it finds complete moments, cuts them to vertical 9:16, adds captions and explains why each one was kept.',
      story: [
        'Most auto-clippers slice a long video every thirty seconds and hope. ClipBlitz runs a story pass first, segmenting the episode into self-contained setups, build-ups and payoffs. A drafting pass then finds the tightest cut inside each story, and edits snap to sentence boundaries so nothing starts mid-word.',
        'A separate AI judge reads the exact cut and names its defects, so every score can be traced back to a real review. On top of the cuts sit animated captions, vertical 9:16 framing and optional YouTube posting. It runs on your own computer, with no watermark and no monthly fee.'
      ],
      points: [
        'Every clip has a measured opening and ending, so nothing starts mid-word',
        'A separate AI judge reads the exact cut and names its defects',
        'Animated captions, vertical framing and optional YouTube posting',
        'Runs on your computer, with no watermark and no monthly fee'
      ],
      highlights: [
        'Story-first segmentation, then drafting',
        'An independent AI judge reads the final cut',
        'Traceable clip scores from real reviews',
        'Animated captions and 9:16 vertical framing',
        'Optional YouTube posting',
        'Runs locally — no watermark and no monthly fee'
      ],
      steps: [
        'Download the Windows installer, or unzip the portable build.',
        'Open ClipBlitz and add a free Groq or Gemini API key.',
        'Drop in a video, or paste a YouTube link, and pick the clips you like.'
      ],
      note: 'The builds are not code-signed, so Windows SmartScreen may ask you to confirm the first time.',
      tags: ['Python', 'FFmpeg', 'Electron', 'AI models'],
      stack: ['Python', 'FFmpeg', 'Electron', 'AI models'],
      cats: ['AI', 'Video', 'Apps'],
      assetLabels: { 'ClipBlitzStudio.apk': 'Android companion app' }
    },
    {
      repo: 'MYRAA', title: 'MYRAA', featured: true, image: 'myraa',
      year: 2026, meta: '2026 · companion · MIT', preview: 'MYRAA',
      tagline: 'A 3D companion with hands on your PC.',
      summary: 'A desktop companion who listens, remembers and speaks, and who can actually do things: open apps, move the mouse, type, drive a browser and help you write code.',
      story: [
        'MYRAA is an attempt to make a desktop companion feel like a presence rather than a chat box. A 3D character with idle, thinking and talking motion sits on top of real computer control: mouse and keyboard simulation, browser automation and developer tools.',
        'She remembers your preferences and past conversations, then turns intent into supervised actions on the machine she lives on. It ships as a Windows installer, a portable build and an Android app, with a 3D character model included for anyone who wants to tinker.'
      ],
      points: [
        '3D character with idle, thinking and talking motion',
        'More than 58 tools for apps, files, terminal and browser',
        'Remembers your preferences and past conversations',
        'Windows installer and portable builds, plus an Android app'
      ],
      highlights: [
        '3D companion with idle, thinking and talking motion',
        'More than 58 tools for apps, files, terminal and browser',
        'Native mouse and keyboard control',
        'Browser automation and developer tools',
        'Remembers preferences and past conversations',
        'Windows installer, portable build and Android app'
      ],
      steps: [
        'Download the installer or the portable .exe for Windows.',
        'Add your own Gemini API key.',
        'Talk or type, for example “open Notepad and write a checklist”.'
      ],
      note: 'MYRAA can control the mouse, keyboard and terminal, so try it on a computer where you are comfortable with that. The Android app and 3D character model come from the v1.0.0 release.',
      tags: ['JavaScript', 'Node.js', 'Electron', 'Android'],
      stack: ['JavaScript', 'Node.js', 'Electron', 'Android', 'AI models'],
      cats: ['AI', 'Apps'],
      extraAssets: [
        { name: 'MYRAA.apk', size: 3517767, url: 'https://github.com/agra-aarav15/MYRAA/releases/download/v1.0.0/MYRAA.apk' },
        { name: 'myraa-evelyn-character.zip', size: 9086736, url: 'https://github.com/agra-aarav15/MYRAA/releases/download/v1.0.0/myraa-evelyn-character.zip' }
      ],
      assetLabels: { 'myraa-evelyn-character.zip': '3D character model' }
    },
    {
      repo: 'mitticloud', title: 'MittiCloud', featured: true, image: 'mitticloud',
      year: 2026, meta: '2026 · cloud · AGPL', preview: 'mitti — your cloud at home',
      tagline: 'Your drawer phone is a cloud now.',
      summary: 'Turns an old Android phone into a personal cloud with photo backup, file storage, website and Node app hosting, and SSH access. “Mitti” means soil: your cloud grows at home.',
      story: [
        'MittiCloud began with a simple question: why rent a cloud when there is a perfectly good phone in the drawer? It turns that phone into a personal cloud — a photo vault and file server, static site and live Node app hosting, and a real SSH shell for standard clients.',
        'The whole system runs on Node 20 and ships as a one-tap Android APK. The unglamorous parts are treated as features: battery and Wi-Fi locks keep the server awake on a spare phone, and the dashboard stays on your home or private network.'
      ],
      points: [
        'Photo vault and file server that keep your data on your own device',
        'Hosts static sites and live Node apps',
        'Real SSH shell for standard SSH clients',
        'Stays running on a spare phone with battery and Wi-Fi locks'
      ],
      highlights: [
        'One-tap Android APK',
        'Photo vault and file server',
        'Hosts static sites and live Node apps',
        'Real SSH access for standard clients',
        'Battery and Wi-Fi locks keep it running',
        'Data stays on your own device'
      ],
      steps: [
        'Download the APK on the old phone and allow the install.',
        'Open MittiCloud and tap “Start MittiCloud 24/7”.',
        'Set battery use to Unrestricted and keep the phone plugged in.'
      ],
      note: 'The web dashboard has no password, and anyone who can open it can change files and run apps. Use it only on your home or private network, never on a public server or a public link.',
      tags: ['JavaScript', 'Node.js', 'Android', 'Self-hosting'],
      stack: ['JavaScript', 'Node.js', 'Android', 'Self-hosting'],
      cats: ['Apps', 'Web']
    },
    /* ---- more projects: still browsable in the GitHub grid and via search ---- */
    {
      repo: 'mittimotion', title: 'MittiMotion', image: 'mittimotion', year: 2026,
      tagline: 'A video editor that never uploads your footage.',
      summary: 'A free, local-first motion-graphics editor for Windows, Linux and Android. Type the edit you want or click a style, then refine every frame by hand on a real multi-track timeline.',
      story: [
        'MittiMotion is a free, local-first motion-graphics editor for Windows, Linux and Android. Import footage, then either edit by hand on a real multi-track timeline or describe the edit you want and review the plan first.',
        'AI edits are plans you review before they touch the project, and each one is a single undo step. There is no account, no server and no subscription, and the editor can turn a long video into captioned vertical clips.'
      ],
      points: [
        'Multi-track timeline with trim, split, transitions, keyframes, colour and audio',
        'AI edits are plans you review first, and each one is a single undo step',
        'Turns a long video into captioned vertical clips',
        'No account, no server, no subscription'
      ],
      steps: [
        'Download the build for Windows, Linux or Android.',
        'Start a project and import your footage.',
        'Edit by hand, or add your own AI key and describe the edit.'
      ],
      stack: ['TypeScript', 'React', 'Electron', 'Android', 'FFmpeg', 'AI models'],
      cats: ['AI', 'Video', 'Apps']
    },
    {
      repo: 'mittigrid', title: 'MittiGrid', image: 'mittigrid', status: 'Proof of concept', year: 2026,
      tagline: 'Every device you own, one brain.',
      summary: 'Pools the spare compute of the machines on your home network or Tailscale mesh, so several small devices can work on one job together.',
      story: [
        'MittiGrid pools the spare compute of the machines on your home network or a Tailscale mesh, so several small devices can work on one job together.',
        'A coordinator and its agents have no npm dependencies. The coordinator builds a llama.cpp command from the devices that are online, Android phones join through a Termux script, and one scheduled job runs each day and records what happened.'
      ],
      points: [
        'Coordinator and agents with no npm dependencies',
        'Builds a llama.cpp command from the devices that are online',
        'Android phones join through a Termux script',
        'Runs one scheduled job a day and records what happened'
      ],
      steps: [
        'Install Node 20 or newer and unzip the download.',
        'Run “node coordinator.js” and open localhost:7400.',
        'Run “node agent.js” on each device you want to add.'
      ],
      stack: ['JavaScript', 'Node.js', 'Self-hosting', 'AI models'],
      cats: ['AI', 'Hardware']
    },
    {
      repo: 'unibot', title: 'UniBot', image: 'unibot', year: 2026,
      tagline: 'A worker on your PC that builds a product a day.',
      summary: 'Give it a niche and it researches a buyer and a problem, writes a PDF guide or template pack, drafts the store listing and files everything in a dated folder for you to publish.',
      story: [
        'UniBot is a local worker that takes a niche and builds a small product around it. It researches a buyer and a problem, writes a PDF guide or template pack, drafts the store listing and files everything in a dated folder for you to publish.',
        'It works with local Ollama, or a free Groq or Gemini key. The dashboard is reachable only from your own machine, outreach drafts are never sent for you, and the queue recovers after a crash.'
      ],
      points: [
        'Works with local Ollama, or a free Groq or Gemini key',
        'Dashboard is reachable only from your own machine',
        'Drafts outreach messages; nothing is sent for you',
        'Recovers its queue after a crash'
      ],
      steps: [
        'Install Node.js 24 or newer and download the source.',
        'Run “npm install”, then “npm start”.',
        'Choose a model source on the setup screen.'
      ],
      stack: ['JavaScript', 'Node.js', 'Self-hosting', 'AI models'],
      cats: ['AI']
    },
    {
      repo: 'leadpilot-whatsapp-ai', title: 'LeadPilot', image: 'leadpilot', year: 2026,
      tagline: 'A WhatsApp sales assistant that does not sleep.',
      summary: 'Replies to WhatsApp leads, works out intent, budget and urgency, scores each one from 0 to 100 and moves the hot ones up a drag-and-drop board.',
      story: [
        'LeadPilot replies to WhatsApp leads in the lead’s own language, works out intent, budget and urgency, scores each one from 0 to 100 and moves the hot ones up a drag-and-drop board.',
        'Groq is the first model choice with Gemini as backup, and a fallback reply goes out if both fail. It can run in QR mode for demos, or on the Meta Cloud API with n8n for production.'
      ],
      points: [
        'Replies in the lead’s own language',
        'Groq first, Gemini as backup, and a fallback reply if both fail',
        'QR mode for demos, Meta Cloud API with n8n for production',
        'Drag-and-drop board for hot leads'
      ],
      steps: [
        'Unzip the runnable package, or clone the repository.',
        'Copy .env.example to .env and add a free Groq key.',
        'Run “npm start” and open localhost:3002.'
      ],
      stack: ['JavaScript', 'Node.js', 'React', 'AI models'],
      cats: ['AI', 'Web'],
      assetLabels: { 'leadpilot-2.0.0-runnable.zip': 'Ready-to-run package', 'leadpilot-2.0.0.zip': 'Small source package' }
    },
    {
      repo: 'leadforge-ox', title: 'LeadForge', image: 'leadforge', year: 2026,
      tagline: 'Find leads, reach out, close the deal.',
      summary: 'A workspace for freelancers and small agencies. It finds businesses from free sources, scores them, drafts follow-up sequences in English or Hinglish and tracks the pipeline.',
      story: [
        'LeadForge is a workspace for freelancers and small agencies. It finds businesses from free sources, scores them, drafts follow-up sequences in English or Hinglish and tracks the pipeline.',
        'The workflow runs from lead search to contact enrichment, website audit, reply copilot and a kanban pipeline — with no API keys required for the lead search.'
      ],
      points: [
        'Lead search with no API keys required',
        'Website audit and contact enrichment',
        'Reply copilot and a kanban pipeline'
      ],
      steps: [
        'Download the source and run “npm install”.',
        'Run “npm run dev”.',
        'Open localhost:3001.'
      ],
      stack: ['TypeScript', 'React', 'AI models'],
      cats: ['AI', 'Web']
    },
    {
      repo: 'unibots', title: 'UniBots', image: 'unibots', status: 'Fork of Rakazo', year: 2026,
      tagline: 'Persistent AI teammates, forked and cleaned up.',
      summary: 'My fork of Rakazo, an open-source app by elie222 for persistent AI teammates. I renamed it, removed upstream workflows that broke in the fork and ran its checks. The feature set is Rakazo’s.',
      story: [
        'UniBots is my fork of Rakazo, an open-source app by elie222 for persistent AI teammates. I renamed it, removed upstream workflows that broke in the fork and ran its checks.',
        'The feature set is Rakazo’s. Windows installer and Android APK builds are attached to the release, and it stays under Apache-2.0, same as upstream.'
      ],
      points: [
        'Windows installer and Android APK attached to the release',
        'Apache-2.0, same as upstream'
      ],
      stack: ['TypeScript', 'Electron', 'Android', 'AI models'],
      cats: ['AI', 'Apps'],
      live: { url: 'https://github.com/elie222/rakazo', label: 'See the original project' }
    },
    {
      repo: 'portable-ai-coding-env', title: 'Portable AI Coding Env', image: 'portable', year: 2026,
      tagline: 'A coding setup that lives on a USB stick.',
      summary: 'The reusable parts of my Windows USB coding setup: portable RustDesk access back to my own machine, host setup scripts and documentation. No passwords or keys are published.',
      story: [
        'Portable AI Coding Env collects the reusable parts of my Windows USB coding setup: portable RustDesk access back to my own machine, host setup scripts and documentation.',
        'No installer is needed on the client PC, host setup and repair scripts are written in PowerShell, and no passwords or keys are published.'
      ],
      points: [
        'No installer needed on the client PC',
        'Host setup and repair scripts in PowerShell',
        'No passwords or keys published'
      ],
      steps: ['Download the source.', 'Follow docs/GUIDE.md.'],
      stack: ['Python', 'PowerShell'],
      cats: ['Apps']
    },
    {
      repo: 'agra-aarav15.github.io', title: 'This website', image: 'portfolio', year: 2026,
      tagline: 'A portfolio that keeps itself up to date.',
      summary: 'The page you are on. A scheduled GitHub Action reads my repositories, releases and READMEs and rewrites the data behind it.',
      story: [
        'This is the page you are on. A scheduled GitHub Action reads my repositories, releases and READMEs and rewrites the data behind it, so new projects and release files appear without a rewrite.',
        'It is a fast, single-page site with no framework and no tracking, hosted on GitHub Pages.'
      ],
      points: [
        'A scheduled GitHub Action refreshes projects, releases and README data on its own',
        'No framework and no tracking'
      ],
      stack: ['JavaScript', 'Self-hosting'],
      cats: ['Web']
    },
    {
      repo: 'ApexWheel-F1', title: 'ApexWheel F1', image: 'apexwheel', status: 'Paused', year: 2026,
      tagline: 'Your phone as an F1 steering wheel.',
      summary: 'A prototype that turns an Android phone into a racing wheel for PC games: tilt to steer, slide for throttle and brake. It is not being developed right now and ships as source only.',
      story: [
        'ApexWheel F1 is a prototype that turns an Android phone into a racing wheel for PC games: tilt to steer, slide for throttle and brake.',
        'It appears to Windows games as an Xbox 360 controller, with gyroscope steering, paddle shifters and haptics. It is not being developed right now and ships as source only.'
      ],
      points: [
        'Appears to Windows games as an Xbox 360 controller',
        'Gyroscope steering with paddle shifters and haptics'
      ],
      steps: ['Download the source.', 'Build the Android app from android/ and the PC companion from server/.'],
      stack: ['C#', 'Python', 'Android'],
      cats: ['Hardware', 'Apps', 'Archive']
    },
    {
      repo: 'clipmax', title: 'ClipMax', image: 'clipmax', status: 'Archived', year: 2026,
      tagline: 'The early prototype that led to ClipBlitz.',
      summary: 'My first attempt at turning long videos into short ones, built as a web service with Next.js, Supabase and a Python and FFmpeg worker. ClipBlitz replaced it.',
      story: [
        'ClipMax was my first attempt at turning long videos into short ones, built as a web service with Next.js, Supabase and a Python and FFmpeg worker.',
        'It is kept for history. ClipBlitz replaced it as the active project.'
      ],
      points: ['Kept for history; the active project is ClipBlitz'],
      stack: ['TypeScript', 'React', 'Python', 'FFmpeg'],
      cats: ['Video', 'Web', 'Archive']
    }
  ]
};
