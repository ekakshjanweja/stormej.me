# layouts

The home comes in two layouts with the same content: the normal one, which scrolls down, and strip, which runs sideways on a desktop and stacks on a phone.

## Sub-features

- `switch`: a header button moves between the two
- `film`: strip leads with a different film on each load
- `music`: strip's spotify panel hides when its api does not answer

## How to get to it (user POV)

- the layout button in the header of either layout
- `/?layout=strip` and `/?layout=classic`

## Driving it with playwright

Preconditions: the server is up and the browser context is new.

- Click `[title="switch to the sideways layout"]`: `.hr`, the film, appears.
- Click `[title="switch to the stacked layout"]`: `.book`, the contents list, appears.
- Reload strip four times: `.hr-title` shows more than one title.
- Abort `**/api/spotify` and reload: no `.ab-spin` is visible.

## Gotchas

- Strip only runs sideways at 1200px and up, with a mouse and with motion allowed. A context with `reducedMotion: "reduce"` gets the stacked form.
- The local worker has no spotify token, so the api answers 503 and the panel is always hidden. Its visible state cannot be proved here.
