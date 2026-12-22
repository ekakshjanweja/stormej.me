# appearance

Light and dark, and three tints of the paper. Dark is pitch black in every tint.

## Sub-features

- `theme`: light or dark, saved
- `tint`: neutral, warm or cool, saved
- `motion`: nothing moves when less motion is asked for

## How to get to it (user POV)

- the sun or moon button in the header
- the dropdown at the foot of every page

## Driving it with playwright

Preconditions: a new context, so nothing is saved yet.

- Click `.theme-btn` and reload: `<html>` keeps the class `dark` and the body is `rgb(0, 0, 0)`.
- Pick each option of `.tint-select`: the paper takes three different colours, and the last one survives a reload in `data-tint`.
- Open a page with `reducedMotion: "reduce"`: no animation runs and no video plays.

## Gotchas

- Find the theme button by its class. On a first visit in dark its label still says "switch to dark mode".
