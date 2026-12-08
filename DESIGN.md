# stormej design language

one green square at a time. the site is a quiet document (lowercase, short factual lines, rows you can scan) with one loud thing in it: the github contribution square, in contribution green. the square is the unit of the whole system: the brand mark, the full stop on every title, the nav marker, the section bullet, the row's hover, the loading state and the strip of recent days above every footer.

the main site (`apps/web`) and the lab (`apps/lab`, under `/experiments`) are one website. they share every value below through one package, `packages/design` (`@stormej/design`). nothing else may hold a colour, a font stack, a size, a space, a radius or a timing.

## where it lives

| file | what |
| --- | --- |
| `packages/design/tokens.css` | every value. colours are `light-dark()` pairs, so one declaration serves both modes |
| `packages/design/base.css` | the shared pieces as plain css (`sj-` classes), so the lab renders them without tailwind |
| `packages/design/chrome.tsx` | `SiteHeader`, `SiteFooter`, `Mark`. presentational: each app passes its link component and controls |
| `packages/design/nav.ts` | `SITE_BRAND`, `SITE_NAV`, `THEME_KEY`, `THEME_GATE` (the lab's pre-paint mode script) |
| `apps/web/app/globals.css` | points tailwind (`@theme inline`), shadcn and fumadocs names at the tokens. no values |
| `apps/lab/app/(home)/home.css`, `(strip)/strip/themes.css` | the lab's own names (`--paper`, `--ink`, `--sage`, …) aliased to the tokens |
| `scripts/check-design.mjs` | fails on literal colours, font families, off-scale sizes and px spacing in changed files. `scripts/check-design.allow` lists the files that may hold literals, each with its reason |

## colour

| token | light | dark | role |
| --- | --- | --- | --- |
| `--color-paper` | `#f1f3ee` | `#0d100c` | the page. neutral, a breath of sage |
| `--color-paper-2` | `#e6e9e2` | `#161b15` | a sunk surface: cards, code, hover fills |
| `--color-ink` | `#11150f` | `#eaeee6` | text, 16.5:1 / 16.3:1 |
| `--color-ink-2` | `#464e43` | `#b3bbae` | secondary text, 7.7:1 / 9.7:1 |
| `--color-ink-3` | `#5c6559` | `#8d9689` | meta, captions, 5.4:1 / 6.3:1 |
| `--color-rule`, `--color-rule-strong` | `#d6dbd1`, `#b9c0b4` | `#252c23`, `#3a4337` | hairlines, outlined controls |
| `--color-accent` | `#0f7f35` | `#39d353` | the one loud thing. 4.58:1 / 9.7:1 on paper |
| `--color-accent-ink` | `#ffffff` | `#07130a` | text on the accent, 5.1:1 / 9.6:1 |
| `--color-sq-0` … `--color-sq-4` | empty day → accent | | the square by level, graph and footer strip |
| `--color-night`, `--color-night-2`, `--color-night-ink`, `--color-signal` | | | dark bands a lab page can drop into, always darker than paper |
| `--color-on-media`, `--color-scrim` | white, black | | controls over photographs and video, whatever the mode |
| `--color-alt-cobalt/-dusk/-violet` (+ `-signal`, `-glow`, `-deep`) | | | accents strip's picker may offer instead of the green. paper, ink and night never change with them |

rules: green is for the square, the primary action, links on hover and the current nav item. never a green word inside a title, never green body text. contrast checked with edesign's checker for every text pair above, both modes, all AA (`~/.factory/evidence/bae328d1/build-1/contrast-check.txt`).

the mode is the visitor's: system by default, `stormej.theme` in localStorage when chosen (next-themes in web, `THEME_GATE` + the lab's `ModeToggle` in the lab, same key, same origin, so the choice follows the visitor between apps). the vault's colour override (`apps/web/lib/site-colors.ts`) writes the same token names.

## type

four faces, loaded by each app's `fonts.ts` under the variable names the tokens read:

| role | token | face | used for |
| --- | --- | --- | --- |
| written | `--font-written` | instrument serif | every page title (upright, `.sj-head` / `.sj-display`, ending on the square), section labels (italic, `.sj-label`), the footer line |
| body | `--font-body` | geist | reading, rows, controls, meta. labels are body, a step smaller, lowercase, never tracked caps |
| display | `--font-display` | inter tight 800–900 | the wordmark, and a lab experiment's poster type (strip). never a page title |
| mono | `--font-mono` | geist mono | code, the clock, numbers that must line up |

one italic word inside a roman title never happens: italics are whole labels.

scale (`--text-*`): `micro` 11 · `caption` 12 · `meta` 13 · `small` 14 · `body` 16/17 · `prose` 17 · `large` 20 · `title` 24–36 · `label` 28 · `lead` 22–32 · `head` 44–68 · `display` 72–168, plus `poster-1` … `poster-5` (screen-sized, for strip's big words). tailwind's `text-xs/sm/base/lg/xl/2xl/3xl` map onto `meta/small/body/prose/title/title/head`. an off-scale size is a bug.

## space and layout

one 4px rhythm: `--space-1` 4 · `2` 8 · `3` 12 · `4` 16 · `5` 24 · `6` 32 · `7` 48 · `8` 64 · `9` 96 · `10` 128.

- `--container` 65rem: the frame. header, page and footer share it on every route (`.sj-frame`), so the brand, the content and the footer start on the same edge.
- `--measure` 43rem: the reading column (`.sj-column`) for lists, legal pages and prose, at the frame's left edge.
- `--gutter` 16px on phones, 32px from 720px.
- detail pages split the frame into a sticky overview column and the story (`StoryLayout`), never breaking out to the window edge.

radius: `--radius-cell` 2 (the square) · `sm` 4 (buttons, focus) · `md` 6 · `lg` 10 · `full`.

## pieces

- **header** (`SiteHeader`): mark + "ekaksh janweja" in the display face, the five nav items (work, projects, blog, trove, about) with a square marker on the current one, then the mode toggle (a half-filled square) and, on phones, the menu. 72px, sticky, paper at 88% with a blur. the same on every route of both apps; strip keeps its sfx, socials, menu and chrome-away behind the same frame.
- **footer** (`SiteFooter`): in web, the last 8 weeks of github activity as a row of squares (none when github is down), "one green square at a time." in the written face, then the brand, new delhi and the live clock, and the quiet links. the lab passes its own place and links into the same component.
- **page head** (`PageHead`, `.sj-page-head`): every page opens the same way: title + square, the page's own one-line description, a count or date.
- **row** (`.sj-row`): a square, a title (lowercase), meta on the right, a description under it. the square steps through the four greens on hover or focus.
- **buttons** (`.sj-btn`, `.sj-btn-go`): 44px, radius 4, one filled (accent) and one outlined. one shape everywhere.
- **states**: loading is four squares stepping (`.sj-loader`, `apps/web/app/loading.tsx`); the error boundary (`apps/web/app/error.tsx`) is a page head with "try again" and "go home"; a section with nothing to show (trove switched off, github down for the footer strip) renders nothing rather than an empty frame.

## motion

quick and eased out: `--dur-1` 120ms (hover, colour), `--dur-2` 220ms (reveals), `--dur-3` 480ms (page), `--dur-loop` 1.2s (loader), one `--ease`. transform, opacity and colour only, never `transition: all`. every animation has a reduced-motion end state; the square fills in steps, not tweens.

## kept from what was there

lowercase voice, keyboard shortcuts (h w p b a g t r, v for trove), the footer clock and new delhi context, the contribution graph, the vault colour override, the curtain, strip's sideways scroll, sfx and picker (now accent-only), the lab's desktop gate and its test hooks.

## cascade

`tokens.css` declares `@layer reset, components;`. `base.css` lives in `@layer components`, an app's universal resets in `@layer reset`, and everything an app writes unlayered wins over both. in web, tailwind's own layers come first, so its utilities (`mt-6`) beat the shared pieces too.

## the floor

tokens only (check-design), `overflow-x: clip` on html and body, `:focus-visible` on every control (2px accent ring), reduced-motion fallbacks, no eyebrows or tracked caps, no middle-dot meta strings (slashes, drawn by `.sj-slashes`), no emoji icons, no card inside a card, no invented numbers.
