/* ------------------------------------------------------------------
   Your words live in this file. Edit freely.
   Versions, download files, dates, stars and new repositories come
   from data.js, which the GitHub Action rewrites on its own.
------------------------------------------------------------------- */
window.PORTFOLIO_CONTENT = {
  owner: 'agra-aarav15',

  person: {
    name: 'Aarav Agrawal',
    location: 'India',
    email: 'aarya121411@gmail.com',
    since: 2025,
    links: {
      GitHub: 'https://github.com/agra-aarav15',
      LinkedIn: 'https://www.linkedin.com/in/aarav-agrawal-86a3553bb/',
      Instagram: 'https://www.instagram.com/agrawalaarav_1/',
      X: 'https://x.com/aarav_4261'
    }
  },

  about: 'I got into code because I wanted to know how things on a screen work. I am a young builder and AI engineer-coder. I write code with my own time and taste, and I want as much of it as possible to stay free.',

  filters: ['All', 'AI', 'Video', 'Apps', 'Hardware', 'Web', 'Archive'],

  /* Repositories listed here are never shown (the profile README is not a project). */
  hide: ['agra-aarav15'],

  /* Order here is the order on the page. featured: true puts it in the big panels. */
  projects: [
    {
      repo: 'clipblitz-ai-shorts', title: 'ClipBlitz', featured: true, image: 'clipblitz',
      tagline: 'One long video in. The clips that matter out.',
      summary: 'A self-hosted clipping studio. Give it a podcast, interview or stream and it finds complete moments, cuts them to vertical 9:16, adds captions and explains why each one was kept.',
      points: [
        'Every clip has a measured opening and ending, so nothing starts mid-word',
        'A separate AI judge reads the exact cut and names its defects',
        'Animated captions, vertical framing and optional YouTube posting',
        'Runs on your computer, with no watermark and no monthly fee'
      ],
      steps: [
        'Download the Windows installer, or unzip the portable build.',
        'Open ClipBlitz and add a free Groq or Gemini API key.',
        'Drop in a video, or paste a YouTube link, and pick the clips you like.'
      ],
      note: 'The builds are not code-signed, so Windows SmartScreen may ask you to confirm the first time.',
      stack: ['Python', 'FFmpeg', 'Electron', 'AI models'],
      cats: ['AI', 'Video', 'Apps'],
      assetLabels: { 'ClipBlitzStudio.apk': 'Android companion app' }
    },
    {
      repo: 'mittimotion', title: 'MittiMotion', featured: true, image: 'mittimotion',
      tagline: 'A video editor that never uploads your footage.',
      summary: 'A free, local-first motion-graphics editor for Windows, Linux and Android. Type the edit you want or click a style, then refine every frame by hand on a real multi-track timeline.',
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
      repo: 'MYRAA', title: 'MYRAA', featured: true, image: 'myraa',
      tagline: 'A 3D companion with hands on your PC.',
      summary: 'A desktop companion who listens, remembers and speaks, and who can actually do things: open apps, move the mouse, type, drive a browser and help you write code.',
      points: [
        '3D character with idle, thinking and talking motion',
        'More than 58 tools for apps, files, terminal and browser',
        'Remembers your preferences and past conversations',
        'Windows installer and portable builds, plus an Android app'
      ],
      steps: [
        'Download the installer or the portable .exe for Windows.',
        'Add your own Gemini API key.',
        'Talk or type, for example “open Notepad and write a checklist”.'
      ],
      note: 'MYRAA can control the mouse, keyboard and terminal, so try it on a computer where you are comfortable with that. The Android app is from the v1.0.0 release.',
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
      tagline: 'Your drawer phone is a cloud now.',
      summary: 'Turns an old Android phone into a personal cloud with photo backup, file storage, website and Node app hosting, and SSH access. “Mitti” means soil: your cloud grows at home.',
      points: [
        'Photo vault and file server that keep your data on your own device',
        'Hosts static sites and live Node apps',
        'Real SSH shell for standard SSH clients',
        'Stays running on a spare phone with battery and Wi-Fi locks'
      ],
      steps: [
        'Download the APK on the old phone and allow the install.',
        'Open MittiCloud and tap “Start MittiCloud 24/7”.',
        'Set battery use to Unrestricted and keep the phone plugged in.'
      ],
      note: 'The web dashboard has no password, and anyone who can open it can change files and run apps. Use it only on your home or private network, never on a public server or a public link.',
      stack: ['JavaScript', 'Node.js', 'Android', 'Self-hosting'],
      cats: ['Apps', 'Web']
    },
    {
      repo: 'Aerolink', title: 'AeroLink', featured: true, image: 'aerolink',
      tagline: 'A cheap ESP32 board becomes a Wi-Fi extender.',
      summary: 'Open-source range-extender firmware written in C on ESP-IDF. The board serves its own frosted-glass dashboard, so there is no app to install and no cloud account.',
      points: [
        'Network scanner, firewall rules, port forwarding and DHCP reservations',
        'Over-the-air updates from the dashboard',
        'Home Assistant support over MQTT',
        'Builds for ESP32, S2, S3, C5 and C6'
      ],
      steps: [
        'Pick your board under Download and get its flash package.',
        'Unzip it and flash the four files at the addresses shown for your board.',
        'Join the AeroLink Wi-Fi network and open 192.168.4.1.'
      ],
      stack: ['C', 'ESP32'],
      cats: ['Hardware'],
      flash: true
    },
    {
      repo: 'mittigrid', title: 'MittiGrid', image: 'mittigrid', status: 'Proof of concept',
      tagline: 'Every device you own, one brain.',
      summary: 'Pools the spare compute of the machines on your home network or Tailscale mesh, so several small devices can work on one job together.',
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
      repo: 'unibot', title: 'UniBot', image: 'unibot',
      tagline: 'A worker on your PC that builds a product a day.',
      summary: 'Give it a niche and it researches a buyer and a problem, writes a PDF guide or template pack, drafts the store listing and files everything in a dated folder for you to publish.',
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
      repo: 'leadpilot-whatsapp-ai', title: 'LeadPilot', featured: true, image: 'leadpilot',
      tagline: 'A WhatsApp sales assistant that does not sleep.',
      summary: 'Replies to WhatsApp leads, works out intent, budget and urgency, scores each one from 0 to 100 and moves the hot ones up a drag-and-drop board.',
      points: [
        'Replies in the lead’s own language',
        'Groq first, Gemini as backup, and a fallback reply if both fail',
        'QR mode for demos, Meta Cloud API with n8n for production'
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
      repo: 'leadforge-ox', title: 'LeadForge', image: 'leadforge',
      tagline: 'Find leads, reach out, close the deal.',
      summary: 'A workspace for freelancers and small agencies. It finds businesses from free sources, scores them, drafts follow-up sequences in English or Hinglish and tracks the pipeline.',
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
      id: 'cfnkurties', title: 'cfnkurties.in', featured: true, image: 'cfn', status: 'Case study offline', lang: 'JavaScript',
      tagline: 'A storefront rebuild for a real shop.',
      summary: 'The whole visual layer of a live e-commerce store, rebuilt in React and Tailwind, with a hardened delivery path and lighter pages for slower mobile connections.',
      points: ['React and Tailwind front end', 'Apache reverse proxy and firewall hardening', 'Lighter mobile payloads'],
      note: 'Case study offline: the demo ran on an Oracle Cloud VM that is now locked, so the live preview is offline for now. The link is kept here for when it is back.',
      stack: ['React', 'JavaScript', 'Linux'],
      cats: ['Web'],
      live: { url: 'https://cfnkurties.in', label: 'Visit the store' }
    },
    {
      repo: 'unibots', title: 'UniBots', image: 'unibots', status: 'Fork of Rakazo',
      tagline: 'Persistent AI teammates, forked and cleaned up.',
      summary: 'My fork of Rakazo, an open-source app by elie222 for persistent AI teammates. I renamed it, removed upstream workflows that broke in the fork and ran its checks. The feature set is Rakazo’s.',
      points: ['Windows installer and Android APK attached to the release', 'Apache-2.0, same as upstream'],
      stack: ['TypeScript', 'Electron', 'Android', 'AI models'],
      cats: ['AI', 'Apps'],
      live: { url: 'https://github.com/elie222/rakazo', label: 'See the original project' }
    },
    {
      repo: 'portable-ai-coding-env', title: 'Portable AI Coding Env', image: 'portable',
      tagline: 'A coding setup that lives on a USB stick.',
      summary: 'The reusable parts of my Windows USB coding setup: portable RustDesk access back to my own machine, host setup scripts and documentation. No passwords or keys are published.',
      points: ['No installer needed on the client PC', 'Host setup and repair scripts in PowerShell'],
      steps: ['Download the source.', 'Follow docs/GUIDE.md.'],
      stack: ['Python', 'PowerShell'],
      cats: ['Apps']
    },
    {
      repo: 'agra-aarav15.github.io', title: 'This website', image: 'portfolio',
      tagline: 'A portfolio that keeps itself up to date.',
      summary: 'The page you are on. A scheduled GitHub Action reads my repositories, releases and READMEs and rewrites the data behind it.',
      points: ['Hand-written HTML, CSS, JavaScript and WebGL', 'No framework and no tracking'],
      stack: ['JavaScript', 'Self-hosting'],
      cats: ['Web']
    },
    {
      repo: 'ApexWheel-F1', title: 'ApexWheel F1', image: 'apexwheel', status: 'Paused',
      tagline: 'Your phone as an F1 steering wheel.',
      summary: 'A prototype that turns an Android phone into a racing wheel for PC games: tilt to steer, slide for throttle and brake. It is not being developed right now and ships as source only.',
      points: ['Appears to Windows games as an Xbox 360 controller', 'Gyroscope steering with paddle shifters and haptics'],
      steps: ['Download the source.', 'Build the Android app from android/ and the PC companion from server/.'],
      stack: ['C#', 'Python', 'Android'],
      cats: ['Hardware', 'Apps', 'Archive']
    },
    {
      repo: 'clipmax', title: 'ClipMax', image: 'clipmax', status: 'Archived',
      tagline: 'The early prototype that led to ClipBlitz.',
      summary: 'My first attempt at turning long videos into short ones, built as a web service with Next.js, Supabase and a Python and FFmpeg worker. ClipBlitz replaced it.',
      points: ['Kept for history; the active project is ClipBlitz'],
      stack: ['TypeScript', 'React', 'Python', 'FFmpeg'],
      cats: ['Video', 'Web', 'Archive'],
      live: { url: 'https://aarav.runs-on.dev/clipmax/', label: 'Old design preview' }
    }
  ]
};
