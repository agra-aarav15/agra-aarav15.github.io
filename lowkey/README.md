# LowKey Business Solutions — scroll-driven 3D concept site

A single static page built as a pitch piece for LowKey Business Solutions.
No build step, no backend, no CDN. All fonts, images and libraries are bundled
in this folder, and every path is relative, so it works as a sub-page
(`/lowkey/`) or opened straight from disk.

## Preview it locally

Open `index.html` in a browser (double-click works), or serve the folder:

```bash
cd lowkey
python3 -m http.server 8080
# then open http://localhost:8080
```

Serving is only needed if your browser blocks local file access to the fonts.

## Publish to GitHub Pages

Drop the folder into the root of the Pages repo as `lowkey/`, then commit and push:

```bash
# from your Pages repo root (the repo that serves aarav.runs-on.dev)
cp -R /path/to/lowkey ./lowkey
git add lowkey
git commit -m "Add LowKey 3D concept site"
git push
```

It goes live at https://aarav.runs-on.dev/lowkey/ (allow a minute for the Pages build).

## What is inside

```
index.html                 all content, real LowKey copy
assets/css/site.css        layout, type, colour, responsive rules
assets/js/scene.js         three.js scene + scroll-driven camera
assets/js/site.js          nav, reveals, depth parallax, progress bar
assets/vendor/three.min.js three.js r150 (bundled, no CDN)
assets/fonts/              Playfair Display + Inter (woff2, self-hosted)
assets/img/                LowKey showcase images (two sizes each)
```

## Performance and fallbacks

- Instanced geometry, no shadows, no post-processing, capped pixel ratio
  (1.75 desktop / 1.4 mobile, 1.25 on 4-core or less).
- If the first 90 frames average slower than 24 ms the scene degrades itself:
  pixel ratio drops to 1, dust and beams are switched off.
- The render loop pauses when the tab is hidden.
- `prefers-reduced-motion: reduce` renders one static frame and turns off
  scroll-linked motion, the marquee and all reveals.
- No WebGL: the page falls back to a CSS gradient stage with all content intact.
- Content is plain HTML, so it is readable and indexable without JavaScript.

## Notes

- Copy, prices, service structure, founders and contact details are taken from
  the live LowKey site (lowkeybusinesssolutions.base44.app) and its service pages.
  Showcase images are LowKey's own demonstration visuals, credited as such on the page.
- The footer marks this as a concept build for presentation, not the live site.
