# agra-aarav15.github.io

Source for [aarav.runs-on.dev](https://aarav.runs-on.dev), the personal site of Aarav Agrawal.

A static site: no framework, no build step. It runs on GitHub Pages as it is.

## What is where

| File | What it holds |
| --- | --- |
| `index.html` | The page |
| `content.js` | Everything written by hand: intro, links, and the words for each project |
| `data.js` | Releases, files and READMEs. Written automatically, so do not edit it by hand |
| `assets/styles.css` | Styles for the design (prism loader, light lens hero, project explorer) |
| `assets/merge.css` | The old header, old layout (profile, feature cards, smaller work) on top of it |
| `assets/app.js` | Projects, GitHub live refresh, filter/search, project sheet, palette, sound |
| `assets/hero.js` | The WebGL light lens in the hero |
| `assets/img/` | Project images |
| `images/` | Older photos kept for the archive |
| `lowkey/` | The LowKey 3D concept site |
| `scripts/sync.mjs` | Reads GitHub and writes `data.js` |
| `.github/workflows/sync.yml` | Runs that script four times a day |

## Preview

Serve the folder on any port, for example `python -m http.server 4180`, and open the page in a browser.

## Publish

Commit and push to `main`. In the repository, open **Settings, then Actions, then General** and check that **Workflow permissions** allows **Read and write** so the sync workflow can commit `data.js`.
