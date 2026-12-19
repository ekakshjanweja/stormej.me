# handoff: stormej brand work

branch `feat/brand`, cut from main. the site redesign lives elsewhere (the highlighter rebuild branch); nothing here
touches `apps/`.

## state

- **logo**: direction 1, "split tile", packaged in `brand/logo/package/` (svg, png, favicon.ico, licences, trademark
  search sheet). not a legal clearance. the site does not use it yet. still in sage green; needs recolouring to ink
  for the neutral theme.
- **font**: stormej sans, regular 400 and medium 500, in `brand/font/dist/` (ttf, woff2, OFL.txt, FONTLOG.txt).
  built on inter tight (OFL), fitted to measurements. gates in `brand/font/checks/`, book in
  `brand/font/book/fontbook.pdf`. medium hit the 3 % stretch limit in five width classes. fontbakery not run.
- **colours**: `brand/colors/palettes.json`. chosen direction: three neutral tints (neutral, warm, cool; warm is the
  default) with no accent, plus five tab colours (work sky, projects lilac, blog lime, trove sun, about tangerine).
  the redesign thread implements it on the site, with pitch black as the dark background. `check.py` is the contrast
  check, `board*.py` build the comparison boards.
- **avatar**: not started. no photos folder was found.
- **video**: `video/src/stormej/` (remotion, 20 s, 1350x1080, 60 fps). two review passes done. no master and no x cut
  yet; it still uses the sage palette and geist, so retheme before rendering.

## to continue on another machine

- `cd video && npm install`, then `npm run audio src/stormej` (the wavs are not committed), `npm run review stormej`,
  `npm run jumps stormej`, `npm run energy stormej`, `npm run master stormej`, `npm run x stormej`.
- logo and font scripts live in the `make-logo` and `make-font` skills and need python with numpy, scipy,
  scikit-image, pillow, skia-pathops, fonttools, uharfbuzz, resvg-py, brotli, plus `potrace`. run them with `python3 -I`.
- not committed on purpose: reference fonts and are.na references (study only, never ship), font caches, the base
  font file (download inter tight again to refit), intermediate font builds, rendered book pages, node_modules,
  renders and rendered audio.
