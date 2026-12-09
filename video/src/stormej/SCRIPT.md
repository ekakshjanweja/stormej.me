# stormej

20 s, 5:4 at 1350x1080 (mastered at 2700x2160), 60 fps, `punchy`, 120 BPM (30 frames a beat), for X.

## The one sentence

The app that shipped with my light couldn't find it, so I built one that can, and that's the job.

## The roast

- **Stranger test.** A phone searching for a light that is sitting 12 cm away, switched on, and failing. Readable
  muted in two seconds.
- **Signature move.** The hue knob is dragged in the app and the real lamp beside the phone changes colour with it,
  while the bytes that carry it cross from phone to lamp.
- **Hooks tried.** A situation (the stock app failing beside the light). A before and after (their remote, then
  lumen). A number (3 years, founding engineer twice). Picked the situation: it needs no words.
- **Cut.** The activity board, the lab strip, the blog and trove, and every employer name and logo: they are other
  companies' names, not his to put on screen. The site still appears, with his own projects.

## What the review passes changed

Pass one:

- The pivot is said out loud as the site arrives, and two captions that repeated the hero line are gone.
- The hook escalates instead of repeating: the lamp is on from the first frame, shuffles from 12 cm to 4 while the
  app searches again, and leans on the phone when it is refused a second time.
- "I reverse engineered the bluetooth" has a picture: hex bytes leave the phone for the lamp on every drag.
- Lumen is mirrored (lamp left, phone right) so the cut from their app to his reads as a new frame, not a near miss.
- Drags and the scroll run on a rest-to-rest curve with no dead time at either end.
- The site page is all there from its first frame and the scroll reveals it.
- No number scrambles through nonsense: the attempt ticks 1 to 2, the distance counts with its ruler.
- A fingertip ring on the phones, the arrow pointer only in the browser.

Pass two:

- "Light found" is a pill that pops in as the scene lands and stays for the whole scene, where pass one's version
  was half a second of small text.
- The bytes appear sharp beside the phone, hold long enough to read, then cross. The caption about them now runs
  over the drags they belong to.
- The hero holds still under "This is what I do" before the page scrolls. The address is already in the bar.
- "Your idea could be next" has something to point at: an empty row at the end of the projects, which the pointer
  takes, and which fills with the accent into the cut.
- The end card says who it is (his name and role) instead of repeating the hero line, lands on the cut as a strike,
  and its chip goes from "Searching for lights" to "1 light found", so nothing reads as a failure beside the domain.
- The first frame is a whole caption, not half of one.
- Nothing is cropped or inside the edge margin: the hook's counter moved up, lumen's "Saved" label is gone.
- The fingertip shows over the ink button. The window keeps the captions' left edge. Slow moves run on transforms,
  not whole pixels. Every scene keeps motion blur on at one sample count, so no ground shifts level.

Not taken: a bigger scale change in the hook and site scenes (the push is slow there on purpose, the story beat is
the lamp and the scroll); trimming the second search; a different layout for the stock app.

## Scenes

| Scene | Frames | Ground | What happens | Three things alive | Scale change | Camera |
|-|-|-|-|-|-|-|
| Hook | 0-360 | paper | The app that came with the light searches, says "No lights found", is asked again and says it again. The light is on, 12 cm away, then 4, then leaning on the phone at 0. | search rings and dots; the lamp rocking, hopping and shuffling closer; the fingertip and the press | the ruler measures out, then closes to nothing | pushes in 1.0 to 1.09, the whole scene |
| Lumen | 360-720 | ink | His own app finds the light and says so. The hue knob drags from warm to purple, brightness climbs 24 to 96, the knob comes back to mint. The lamp follows every move. | the knob, dial and pill; the lamp's colour and throw; bytes crossing from phone to lamp | the push in on the brightness climb | drifts, leans in over the hue drag, pushes to 1.17, pulls back before the last drag |
| Site | 720-960 | well | stormej.me. The hero holds, then the page scrolls to projects: lumen still on mint and still alive, burrow with its real numbers, turi, flux, and an empty row, "your idea". The pointer takes it and it fills into the cut. | the scroll; the lumen card's light; the pointer and the row answering it | the page scrolls 540 px | pushes in 1.0 to 1.07 from the left edge |
| End | 960-1200 | ink | The cut is the strike: the tile lands large with its halves thrown apart and they drive home into the mark. The name wipes in, his name and role rise, stormej.me types, the lamp is back on mint, and the chip turns over from "Searching for lights" to "1 light found". | the mark's pulse on every beat; the typing and the caret; the lamp breathing | the mark lands at 1.45 and settles to 1 | pushes in 1.0 to 1.08 to the last frame |

## Every word on screen, in order

Captions (Instrument Serif, 92 px, one line per beat):

1. I bought a great little light
2. Its own app could not find it
3. So I built my own
4. I reverse engineered the bluetooth
5. This is what I do
6. Your idea could be next

Hook UI: 9:41 · Light Remote · Searching for lights... · No lights found · Keep your light switched on and close to
this phone · Search again · attempt 1 of 3, attempt 2 of 3 · 12 cm away, counting down to 0 cm away

Lumen UI: 9:41 · My light · Light found · Finding your light · 24% · Warm (the number climbs to 96, the name follows
the knob: Amber, Lime, Mint, Blue, Purple) · White, Color, Effects · Hue · two-digit hex bytes between phone and lamp

Site: stormej.me · ekaksh janweja · work, projects, blog, trove, about · product · mobile · ai · early-stage engineer
building products from idea to production. · i work across product and engineering to turn messy ideas into fast,
polished software that people actually use. · get in touch · resume · projects · My light, 96% · Mint · lumen, a
better remote for bluetooth led lights · 10.49 gb in 6 caches, flutter pub cache 5.57 gb, bun cache 2.11 gb, xcode
derived data 1.73 gb · burrow, tiny native mac app for developers · turi, ai powered email client · flux, real-time
visual workspace · your idea, get in touch

End: stormej (the wordmark) · ekaksh janweja early-stage engineer · stormej.me · Searching for lights, then 1 light
found

## Sound

`punchy` in D minor at 120 BPM. Keys, crackle and soft hats under the hook; the beat drops at frame 360 on the cut to
lumen; the end card lands on the tonic at frame 960. Effects in key on picture events: a ping as the gap is
measured, a tick on each refusal, a press on each button press and drag, a chime when the light is found, a land on
the cut to the site, a letter tick per typed character of the domain, a flip on the chip, a thump on the end card.
Mastered to -14 LUFS.

## Before posting

- Fonts on screen: Instrument Serif, Geist, Geist Mono, and Inter Tight outlined in the wordmark. All four are SIL
  OFL 1.1; the licence files are in `public/fonts/` and `brand/logo/package/LICENSES/`.
- The end card's mark is logo direction 1, "split tile", the one picked, set in the brand lockup's own proportions.
- "12 cm away", "attempt 2 of 3" and the hex bytes' values are invented for the story. That hue and brightness each
  travel as one byte of a broadcast is from the lumen write-up on the site. The burrow numbers (10.49 gb in 6 caches
  and the three cache sizes shown) are from the site.
- The hero line is the live site's, with the stray comma after "product" left out.
- "This is what I do", "Your idea could be next" and the "your idea / get in touch" row are written for this video.
  The row is not on the real site.
- The stock app in the hook is generic on purpose: it names no product. Its layout is close to lumen's own search
  screen, which the second review pass noted and which was left as it is.
- Nothing here was listened to. The sound is checked by measurement only.
- Remotion is free for individuals and companies of up to 3 people; a larger company needs a company licence.
