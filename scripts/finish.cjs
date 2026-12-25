// One-time integration of the complete v3 design.
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
const write=(f,s)=>fs.writeFileSync(path.join(root,f),s);
let h=read('index.html');
h=h.replace('<meta name="theme-color" content="#000000">','<meta name="theme-color" content="#090a0b">\n<meta name="portfolio-version" content="v3-complete-2026-12-25">');
h=h.replace('<link rel="stylesheet" href="assets/styles.css">','<link rel="stylesheet" href="assets/styles.css">\n<link rel="stylesheet" href="assets/finish.css">');
h=h.replace('<div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>','');
h=h.replace('<div class="grain" aria-hidden="true"></div>','');
h=h.replace(/<i class="cur[^>]+><\/i>/g,'');
h=h.replace('<canvas id="lens" aria-hidden="true"></canvas>','<div class="focal-light" aria-hidden="true"><i></i></div>');
h=h.replace('<script src="assets/hero.js" defer></script>','');
h=h.replaceAll('<span>no subscriptions, ever</span>','<span>LowKey 3D</span>');
h=h.replace('Every public project, pulled live from @agra-aarav15. Push something new and it shows up here on its own.','Open-source projects from @agra-aarav15, alongside client work and independent builds. Updated from GitHub.');
h=h.replace('Straight from GitHub.','The whole collection.');
h=h.replace('aria-label="Filter projects by language"','aria-label="Filter projects by language"');
h=h.replace('href="#projects" data-magnet><span>See the work','href="#work" data-magnet><span>See the work');
h=h.replace('I’m an AI-focused developer. Most of my free time goes into turning ideas into working tools — AI tools, web interfaces, Python utilities and firmware — and I care about the details.','I build AI tools, interfaces and small systems. From a video studio on your desktop to firmware on an ESP32 — I care about the whole thing.');
h=h.replace('A storefront rebuild, an open-source Wi-Fi extender, an AI clipping studio, a 3D companion and a personal cloud — 2025 to now.','A storefront, a Wi-Fi extender, an AI clipping studio, a desktop companion and a personal cloud. Built from the interface down.');
h=h.replace('</main>','<noscript><section class="wrap section"><h2>Explore the projects</h2><p>Enable JavaScript for project filters and case studies, or <a href="https://github.com/agra-aarav15?tab=repositories">browse Aarav’s repositories</a>. <a href="/lowkey/">Visit LowKey</a>.</p></section></noscript>\n</main>');
write('index.html',h);
let c=read('content.js');
c=c.replace("id: 'cfnkurties', title: 'cfnkurties.in', featured: true, image: 'cfn',","id: 'cfnkurties', title: 'cfnkurties.in', featured: true, image: 'cfn', status: 'Live site offline', lang: 'JavaScript',");
c=c.replace("'The site is checked every time this page loads. If it does not answer, the card says so and the reason appears here.'","'The live storefront is currently unavailable. This case study records the React and Tailwind rebuild and the hosting work; a live preview is not available.'");
c=c.replace("      live: { url: 'https://cfnkurties.in', label: 'Visit the store' },\n",'');
c=c.replace("      action: { kind: 'live', label: 'Visit the store', href: 'https://cfnkurties.in' },\n",'');
c=c.replace("      offlineReason: 'Oracle locked the free-tier VM after a limit change.'","      note: 'The live storefront is offline. The previous Oracle Cloud VM is unavailable.'");
c=c.replace(/,?\s*live: \{ url: 'https:\/\/aarav.runs-on.dev\/clipmax\/', label: 'Old design preview' \}/,'');
c=c.replace('  projects: [',`  projects: [
    {
      id: 'lowkey', title: 'LowKey 3D', lang: 'JavaScript', year: 2026,
      tagline: 'Websites, automation and creative work for businesses.',
      summary: 'LowKey now operates as LowKey Business Solutions: a Nigeria × India studio building custom websites, practical business automation and creative work.',
      story: ['LowKey brings web development, automation and creative work into one small studio. The current site leads with real projects and a custom-build service for businesses.', 'Originally listed here as LowKey 3D, the studio now works as LowKey Business Solutions. Explore the current site for its work, services and contact details.'],
      points: ['Custom business websites', 'Business automation', 'Creative design'],
      stack: ['JavaScript', 'HTML', 'CSS'], cats: ['Web'], noDownload: true,
      action: {kind: 'live', label: 'Explore LowKey', href: '/lowkey/'},
      live: {url: '/lowkey/', label: 'Explore LowKey'}
    },`);
write('content.js',c);
let a=read('assets/app.js');
a=a.replace("const safe = u => /^https:\\/\\//i.test(u || '') ? u : '#';","const safe = u => /^(https:\\/\\/|\\/(?!\\/))/i.test(u || '') ? u : '#';");
// HTTP availability cannot be inferred from an opaque browser response.
a=a.replace(/const liveState = new Map\(\);[\s\S]*?(?=function actionButtons)/,`function liveFor(){ return null; }
function statusOf(p){ return p.status || (p.data && p.data.archived ? 'Archived' : null); }

`);
a=a.replace('  pingAllLive();','').replace('  pingOne(id);','');
a=a.replace('  if (repo && !p.noDownload) fetchRelease(repo.name)', '  if (repo && repo.release && !p.noDownload) fetchRelease(repo.name)');
a=a.replace("const p = projects.find(x => x.data && x.data.name === r.name);","const p = projects.find(x => x.data && x.data.name === r.name || !x.data && idOf(x) === r.name);");
a=a.replace('href="https://github.com/${esc(CONFIG.user)}/${esc(r.name)}" target="_blank" rel="noopener">${esc(r.name)}</a>', '${r.local ? `href="#projects" data-case="${esc(r.name)}"` : `href="https://github.com/${esc(CONFIG.user)}/${esc(r.name)}" target="_blank" rel="noopener"`}>${esc(p ? p.title : r.name)}</a>');
a=a.replace("r.description || (p && p.tagline) || 'No description yet.'", "r.description || (p && (p.tagline || p.summary)) || `${r.language || 'Open-source'} project by Aarav Agrawal.`");
a=a.replace('return (list || repos)\n    .filter',"return [...(list || repos), ...projects.filter(p => !p.repo).map(p => ({name:idOf(p), description:p.tagline, language:p.lang || 'Web', local:true}))]\n    .filter");
// Keep the system cursor and use event-driven reveals, without a full-screen shader.
a=a.replace('  cursorInit();','');
write('assets/app.js',a);
console.log('Integrated v3 and completed project content.');
