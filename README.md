# Portfolio of Aarav Agrawal

A static site: no framework, no build step. It runs on GitHub Pages as it is.

## What is where

| File | What it holds |
| --- | --- |
| `content.js` | Everything written by hand: your intro, links, and the words for each project |
| `data.js` | Releases, files and READMEs. Written automatically, so don't edit it |
| `index.html` | The page |
| `assets/` | Styles, scripts, fonts and pictures |
| `scripts/sync.mjs` | Reads GitHub and writes `data.js` |
| `.github/workflows/sync.yml` | Runs that script four times a day |

## Putting it online

1. Copy everything in this folder, including `.github`, into the `agra-aarav15.github.io` repository.
   Keep the `lowkey` folder that is already there.
2. In the repository, open **Settings, then Actions, then General** and check that
   **Workflow permissions** allows **Read and write**.
3. Open the **Actions** tab, pick **Sync projects from GitHub** and press **Run workflow** once.
4. The old `app.js`, `styles.css`, `theme.js` and `images/` are no longer used by this page.
   Delete them only if nothing else (such as `lowkey`) needs them.

## How updates work

* The workflow rewrites `data.js` when a repository, release or README changes.
* The page also asks GitHub directly while someone is visiting, so a new release can show up
  before the next scheduled run.
* A new repository appears on the site by itself, using its GitHub description and README.
  To give it better words and a picture, add an entry to `projects` in `content.js`.
* To keep a repository off the site, add its name to `hide` in `content.js`.

GitHub pauses scheduled workflows after 60 days with no activity in a repository.
If that happens, press **Enable workflow** in the Actions tab.
