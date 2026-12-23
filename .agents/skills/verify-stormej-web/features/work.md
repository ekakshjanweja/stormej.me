# work

The roles, on the home and on their own page, where they sit on an axis of years. Each opens a case study.

## Sub-features

- `hover`: a row shows two screens of the app when pointed at or focused
- `axis`: each role's bar is placed by its own dates
- `case`: a case study opens on its screens, which follow the theme

## How to get to it (user POV)

- the work section of the home
- `/work`, from the header, the thumb index, the footer or the `w` key
- `/work/<slug>`, from any row

## Driving it with playwright

Preconditions: a desktop context with a mouse, 1100px wide or more.

- Hover the second `.roll-row` on `/`, or `.axis-role` on `/work`: its `.row-preview` goes from hidden to visible.
- Tap a `.roll-row` in a touch context at 390: the case study opens.
- Open `/work/fpv-labs` in dark and click `.theme-btn`: the files in `.stage-screens` change from `_dark` to the light ones.

## Gotchas

- team black box has no screens, so its row shows none. That is expected.
- The previews need a fine pointer. Nothing shows on touch, by design.
