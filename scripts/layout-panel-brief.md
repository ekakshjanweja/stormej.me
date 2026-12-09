# layout panel brief: stormej.me, the two home layouts

you are one seat on a three-seat design panel. score two pages out of 10 each, on your own, from the screenshots named below. you will not see the other seats' scores and you should not guess them. this is read-only: do not edit any file, do not start or stop any server.

## what is being judged

stormej.me is ekaksh janweja's personal site (an early-stage engineer in delhi: mobile, ai, native, full stack). it has two home layouts that a visitor switches between with the button left of the sound button in the header, and the choice sticks:

- **main**: the stacked layout at `/`. a hero with the name statement and a contents list, then work, projects, blog, the publication, trove, watch, about, and the footer.
- **strip**: the layout at `/strip`. on a desktop with motion on it runs sideways: the page scrolls and the panels slide past, pinned. on a phone, or with reduced motion, it stacks vertically. it opens on a single instagram reel the visitor can drag around (prev / next, click for sound), then what i do, work, side projects, about, the spotify "on rotation" panel (records play a clip), contact, and the footer.

score the layout and design of these two pages: composition, hierarchy, spacing rhythm, alignment, type, colour, details, both themes, phone and desktop.

## the owner's decisions (they beat any preference of yours: do not mark them down or ask for them to be undone)

- the logo is the split tile mark (a rounded tile cut by a bolt) beside the "stormej" wordmark. keep it.
- type: erode (serif) for statements and headings, stormej sans for text, fragment mono for labels and figures. strip's big words are erode only; there is no font switch.
- neutral paper with three tints (warm is the default, neutral, cool) switched at the foot of the page; pitch black paper in dark.
- five tab colours, one per nav tab (work sky, projects lilac, blog lime, trove sun, about tangerine), the same in light and dark with dark text on them. areas without a tab take a neutral grey chip. colour is used as highlighter strokes on short headings and names, and as area tags; running text and long lines stay unmarked.
- the nav is five small filled chips in the tab colours. hovering one only dims it slightly and plays a small sound; the page you're on carries an ink line under its chip.
- a thumb index of tabs on the right edge.
- strip has no custom cursor, mouse trail, click burst or magnetic buttons. it should not get them back.
- strip's hero is one reel at a time (reels only, no project films), draggable like a photo you pick up.
- the footer on both: the mark with a one-line tagline, an index in two columns, an "elsewhere" column, a colophon, and a last row with © privacy terms vault on the left and the paper tint switch on the right.
- only real content (work, projects, posts, the publication, numbers and songs come from the repo or a live fetch). no emoji.
- wcag aa text contrast; 390 and 1440 with no sideways page scroll; visible keyboard focus; reduced motion respected.

## what to look at

the capture folder is given in your task message. open every image at full size; they are tall, so read them in full.

- `sheets/home.png` and `sheets/strip.png`: an overview of each page (desktop light, desktop dark, phone light, phone dark, side by side). start here.
- `home-1440-light.png`, `home-1440-dark.png`, `home-390-light.png`, `home-390-dark.png`: the main layout, full page.
- `strip-390-light.png`, `strip-390-dark.png`: strip on a phone, full page.
- `strip-frames/light-NN.png`, `strip-frames/dark-NN.png`: strip on a 1440 desktop with motion on, one frame per screen of scroll, in order. some frames are caught between two panels mid-slide; that is what a visitor sees while scrolling, so judge it, but don't treat a half-panel alone as a defect.
- `strip-1440-light.png`, `strip-1440-dark.png`: strip on a desktop with reduced motion, stacked.

## how to score

one number out of 10 for each page as it renders, where 10 is a page a top product designer would ship and put in their own portfolio without hesitation, and 7 is competent but generic. weigh: (1) composition and use of the page (does each section earn its space; empty or awkward gaps; balance), (2) typographic hierarchy, spacing rhythm and alignment, (3) polish of details in both themes, (4) the phone layout, (5) one unified language between the two layouts, (6) distinctiveness without loudness.

be specific. every weakness names the page, the width and theme, the section, and exactly what is wrong (sizes, gaps, alignments, what collides with what).

answer in this shape and nothing else:

```
main: <number with one decimal>/10
strip: <number with one decimal>/10
strongest: <three short bullets across both pages>
weakest main: <the three changes that would raise main's score most, most important first>
weakest strip: <the three changes that would raise strip's score most, most important first>
```
