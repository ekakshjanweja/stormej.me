# handoff: stormej brand work

started on omarchy, continues on tinylocal. one branch holds the unified redesign and everything below.

## state

- **logo**: direction 1, "split tile", chosen and packaged in `brand/logo/package/` (svg, png, favicon.ico, licences,
  trademark search sheet). not a legal clearance. the site does not use it yet: favicon and `apps/web/public/stormej.png`
  still show the old bolt.
- **font**: not built. targets measured (`brand/font/targets.json`), 717 open families ranked (`shortlist.json`,
  `shortlist.png`). waiting on a yes for the base: recommended Inter Tight, then fit, space, package, book.
- **avatar**: not started. needs the real path to the photos (`~/Documents/media/photos` did not exist on omarchy).
- **video**: `video/src/stormej/` (remotion, 20 s, 1350x1080, 60 fps). two review passes done and fixed. last review
  cut passed jumps (0) and energy (every scene). the master render was interrupted, so there is no master, no x cut.
  audio checks passed on the preview mix only; the muxed master still needs `audio:check -- --mp4`.
- **colours**: asked for, not started. the redesign defines palettes in `apps/web/lib/site-colors.ts`.

## to continue on another machine

- `cd video && npm install`, then `npm run audio src/stormej` (the wavs are not committed), `npm run review stormej`,
  `npm run jumps stormej`, `npm run energy stormej`, `npm run master stormej`, `npm run x stormej`.
- logo and font scripts live in the `make-logo` and `make-font` skills and need python with numpy, scipy,
  scikit-image, pillow, skia-pathops, fonttools, uharfbuzz, resvg-py, brotli, plus `potrace`. run them with `python3 -I`.
- not committed on purpose: downloaded are.na references (`brand/logo/refs`, study only, never ship), font caches,
  node_modules, renders (`video/out`), rendered audio. `brand/logo/measurements.json` and `calibration.json` are kept.
- remotion licence: free for individuals and companies of up to 3 people.
