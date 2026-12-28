# design panel brief: stormej.me

you are one seat on a three-seat design panel. score the rendered site out of 10, on your own, from the screenshots in the folder your task message names. you will not see the other seats' scores and you should not guess them. your work is read-only: open images, change nothing, run nothing that writes.

## what the site is

the portfolio of ekaksh janweja, a founding engineer who builds mobile apps, ai products and developer tools. engineers, founders and people hiring read it. it has one home in two layouts a visitor can switch between (the normal one, and "strip", which runs sideways on a desktop and stacks on a phone), and a set of pages behind it.

## what the owner asked for, verbatim

"improve the design give me more variation and keep improving across the board"

read that as: the pages and sections should have different compositions, scale, density and rhythm inside one design language. it is not a request for a new brand or for a pile of effects.

## the language it is written in

- a well-set book on neutral paper. three tints of the paper (warm, the default, neutral and cool), switched at the foot of every page. dark mode is pitch black (#000000) in every tint.
- type: Erode, a serif, for statements and headings; Stormej Sans for text; Fragment Mono for labels and figures.
- colour comes only from five tab colours, one for each tab in the nav: work sky, projects lilac, blog lime, trove sun, about tangerine. they are the same in light and dark with dark text on them. areas without a tab (publications, watch) take a neutral grey.
- the tab colours are used as highlighter strokes on short headings and names, and as area tags where a page has no such heading.
- signature devices: the filled chips of the nav, the marker strokes, the matted project shots, a github year graph with streaks, a snake game at the foot of the page.

for the repetition the owner pointed at, the side tabs, the hero's contents list and the tag over a heading were taken out: the header is the way in, and a heading carries its area's colour. the owner asked for less repetition, not for this particular answer, so it can be judged.

## what the owner has already decided

these are fixed. they beat any preference of yours: do not ask for them to change and do not mark the site down for them.

- the logo stays as it is: the rounded tile with the bolt. the five tab colours, the three tints and pitch black dark mode stay.
- highlighter strokes go only on headings and short names, never on long lines of text.
- work and projects are separate areas.
- the home shows exactly three projects (umber, burrow, aarthiq), and shows them small.
- the blog rows on the home are simple, all the same size, two lines at most.
- work rows show images when they are pointed at. a still screenshot cannot show that, and a phone has no hover.
- nothing is said again and again (2026-12-28: "do you not think a lot of things are being repeated again and again").
- projects carry no classification labels.
- there is one github graph, with a year switcher and the current and highest streaks marked by a fire and a trophy emoji. those two emoji are intended.
- snake is at the foot of every page of the normal layout. there is one search for the whole site. the resume page draws the pdf in the page.
- strip and normal hold the same content. strip shows a different reel or film on each load, so its first picture differs between shots. it hides its music panel when the music api gives no answer, as in these shots.
- no glass or blur effects.
- only real content. short lists are short because that is all there is: never ask for invented projects, numbers, quotes or roles.

## sites the owner likes

look at these at full size before you score:

- `/home/stormej/.factory/evidence/bae328d1/build-1/research/ref-dhruvdeora-com-1440.png` and `ref-dhruvdeora-com-390.png`
- `/home/stormej/.factory/evidence/bae328d1/build-1/research/ref-yashsehgal-com-1440.png` and `ref-yashsehgal-com-390.png`
- `/home/stormej/.factory/evidence/bae328d1/build-1/research/ref-aniketpawar-com-1440.png` and `ref-aniketpawar-com-390.png`

nexvyn.dev is another one the owner likes; there is no shot of it. what they share: content first, quiet confidence, craft in small details, colour in small deliberate doses, work shown visually. the owner does not like generic ai-looking interfaces or default component-library layouts. do not open the `ref-stormej-me-*` files in that folder: they are an old site.

## what to look at

the folder holds, for every page:

- `<page>-<1440|390>-<light|dark>.png`: the whole page at that width.
- `sheets/<page>.png`: a contact sheet, desktop light, desktop dark, phone light, phone dark. use it for an overview only.
- `parts/<page>-<width>-<scheme>-<n>of<m>.png`: the same tall page cut into slices at true size. judge type, spacing and detail from these, because a tall page is shrunk when you open it whole. a cut through a line of text is the slice, not the site.

the pages are home-classic, home-strip, work, work-detail, projects, project-detail, blog, blog-detail, publications, publication-detail, trove, trove-detail, watch, about, gear, brand, resume, privacy, terms, vault, dev-states (the empty, loading and error states side by side, not a public page), dev-sounds (not public) and not-found.

`home-strip-1440-*` is a stack of screens: the first ones follow the sideways ride from left to right, the last ones scroll down. a panel cut at the edge of a screen continues in the next one.

start with the sheets, then open the parts for home-classic, home-strip, work, work-detail, projects, project-detail, blog, blog-detail, trove, trove-detail, watch, publications and about, in light and dark, at both widths. look at the sheet of every other page.

## hard requirements

light and dark both designed; readable text contrast (WCAG AA); no sideways scroll at 390 or 1440; empty, loading and error states designed; one design language on every page and in both layouts.

## how to score

one number out of 10, with one decimal, for the whole site as it renders. 10 is a site you would put next to the sites above without hesitation. 7 is competent but generic. weigh:

1. variation: pages and sections have compositions, scale and density of their own, and still belong to one language
2. typographic hierarchy, spacing rhythm and alignment
3. how well work, projects and writing are shown
4. polish of details and states, in both themes
5. the phone layouts
6. distinctiveness without loudness

answer in this shape and nothing else:

```
score: <number with one decimal>/10
strongest: <three short bullets>
weakest: <the three changes that would raise your score most, most important first, each naming the page(s) and what exactly is wrong>
```
