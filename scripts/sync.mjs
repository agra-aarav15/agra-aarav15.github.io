#!/usr/bin/env node
// Reads every public repository, its newest release and its README, then writes data.js.
// Run by .github/workflows/sync.yml. Needs Node 18 or newer and no packages.
import { readFile, writeFile } from 'node:fs/promises';

const OWNER = process.env.OWNER || process.env.GITHUB_REPOSITORY_OWNER || 'agra-aarav15';
const TOKEN = process.env.GITHUB_TOKEN;
const OUT = new URL('../data.js', import.meta.url);
const PREFIX = 'window.PORTFOLIO_DATA = ';
const NOT_A_DOWNLOAD = /\.(ya?ml|blockmap|sha256|png|jpe?g)$|sha256sums|checksums/i;

async function api(path, accept = 'application/vnd.github+json') {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: accept,
      'User-Agent': `${OWNER}-portfolio-sync`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {})
    }
  });
  if (res.status === 404) return null;                       // no release, or no README
  if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${path}`);
  return accept.includes('raw') ? res.text() : res.json();
}

const hasDownloads = r => r && r.assets.some(a => !NOT_A_DOWNLOAD.test(a.name));

async function newestRelease(full) {
  let release = await api(`/repos/${full}/releases/latest`);
  if (!hasDownloads(release)) {
    const all = (await api(`/repos/${full}/releases?per_page=20`)) || [];
    release = all.find(r => !r.draft && !r.prerelease && hasDownloads(r)) || release;
  }
  if (!release) return null;
  return {
    tag: release.tag_name,
    published_at: release.published_at,
    assets: release.assets.map(a => ({ name: a.name, size: a.size, url: a.browser_download_url }))
  };
}

async function listRepos() {
  const all = [];
  for (let page = 1; ; page++) {
    const batch = await api(`/users/${OWNER}/repos?type=owner&sort=pushed&per_page=100&page=${page}`);
    if (!batch) throw new Error(`No GitHub user called ${OWNER}`);
    all.push(...batch);
    if (batch.length < 100) return all.filter(r => !r.private);
  }
}

const repos = [];
for (const r of await listRepos()) {
  const readme = await api(`/repos/${r.full_name}/readme`, 'application/vnd.github.raw+json');
  repos.push({
    name: r.name,
    description: r.description,
    language: r.language,
    stars: r.stargazers_count,
    fork: r.fork,
    archived: r.archived,
    pushed_at: r.pushed_at,
    created_at: r.created_at,
    default_branch: r.default_branch,
    topics: r.topics || [],
    homepage: r.homepage,
    license: r.license && r.license.spdx_id !== 'NOASSERTION' ? r.license.spdx_id : null,
    release: await newestRelease(r.full_name),
    readme: (readme || '').slice(0, 60000)
  });
}
// An empty answer is far more likely to be a GitHub hiccup than a real one: keep the old file.
if (!repos.length) throw new Error('GitHub returned no repositories; data.js left as it was');
repos.sort((a, b) => a.name.localeCompare(b.name));

let previous = null;
try {
  const old = await readFile(OUT, 'utf8');
  previous = JSON.parse(old.slice(old.indexOf(PREFIX) + PREFIX.length).replace(/;\s*$/, '')).repos;
} catch { /* first run */ }

if (JSON.stringify(previous) === JSON.stringify(repos)) {
  console.log('Nothing changed.');
} else {
  const data = { generatedAt: new Date().toISOString(), owner: OWNER, repos };
  await writeFile(OUT, `// Written by scripts/sync.mjs. Do not edit by hand.\n${PREFIX}${JSON.stringify(data)};\n`);
  console.log(`Wrote data.js with ${repos.length} repositories.`);
}
