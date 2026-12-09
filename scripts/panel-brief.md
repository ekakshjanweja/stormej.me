# design panel brief: stormej.me, the highlighter rebuild

you are one seat on a three-seat design panel. score the rendered site out of 10, on your own, from the screenshots named below. you will not see the other seats' scores and you should not guess them.

## what the owner asked for, verbatim, in order

1. "i want to improve my website main goal is to have a unified design language and a very mature polished design go accross the web see what type of website do engineers similar to me have. also here are few directions i like https://www.dhruvdeora.com/ https://www.yashsehgal.com/ https://www.aniketpawar.com/ [...] i would like you do go radical take bold decisions and come up with something unique as well as of my taste"
2. "another thing we can experiment with colors as well"
3. "can i see what is being changed on my mac simultaneously"
4. "okay i dont like the direction you are going in keep the logo the same and build things from scratch no need to take inspiration from current site"
5. "in darkmode use a pitch black theme, also make sure we archive lumen and add umber as a project"
6. "also reduce the highlight things on text only keep them on headings maybe and in the blogs section in home keep every entry of the same size maybe add some sounds and micro interactions that will go with the website"
7. "also keep work and projects separate try not to highlight long lines of text"
8. "in the work section show images on over and the blog one should be simple one max two line texts"
9. "show images on hover for merlin and other as well"
10. "also for projects only keep burrow umber and aarthiqai on homepage archive turi as well make sure they are displayed on the homepage in a much better way look at the examples i gave you"
11. "also add haptics"
12. "small thing umber's look landing everything has been updated please go to umber's landing page or the actual app to grab new screenshots, you can also use the umber mcp to create a new launch video for umber which can be managed through umber's projected and then finally pushed on its github and also its landing etc and also updated on my portfolio"
13. "change the sound on theme switch add haptics and more microinteractions"
15. "how about we move to a neutral color theme with the 5 accent colors on the work lab writing about contact tabs" and "do one thing keep three modes neutral cool warm and somewhere in the end give a toggle/some other component to switch or toggle between these and then control the unify and redesign thread to get this design implemented"
16. "in the strip one put the reel on the front page instead of the last flash effect add something else and in the main site use the github activity monitor should be in the bottom like in a background very subtle or something else i need the activity monitor somwhere and also remove the mention of the strip in the actual strip site"
17. "also fix the routing in the strip page"
18. "https://www.instagram.com/reel/DfuyBEqS1YU/ https://www.instagram.com/reel/Df47XmOSDwd/ https://www.instagram.com/reel/DfkAdcrSwVC/ add these reels also / also in the strip one on the home every reload should show a different reel or project video / also content across strip and main should be the same"

statement 4 governs. resemblance to the owner's previous site earns nothing; if anything in the shots looks like the old site (sage/green paper, a heavy black grotesk name, a green github-squares motif as the signature, italic serif section labels), count it against the score.

## the direction it is judged against ("highlighter")

the owner chose this direction from four comps. judge the build against it, not against your own taste for a different direction:

- spec comp, read the files and look at the shots: `/home/stormej/.factory/directions/r2/a/index.html`, `inner.html`, `site.css`, and `/home/stormej/.factory/directions/r2/a/shots/*.png` (home and a blog post, 1440 and 390, light and dark).
- the idea: a well-set book on neutral paper (statement 15): three tints, warm (the default, #fbfaf7), neutral and cool, switched at the foot of every page; pitch black paper in dark in every tint (#000000, statement 5), Erode serif for statements and headings, Schibsted Grotesk for text, Fragment Mono for labels and figures. five tab colours, one per nav tab (work sky, projects lilac, blog lime, trove sun, about tangerine), the same in light and dark with dark text on them; areas without a tab (publication, watch) take a neutral grey chip, used as highlighter strokes on short headings and names and as area tags (statements 6 and 7: running text and long lines stay unmarked); a thumb index of tabs on the right edge; the nav is five filled chips in the tab colours; a contents list with dotted leaders and counts in the hero.
- the home's projects (statement 10, replacing the second comp's "work wall"): three matted project features (umber, burrow, aarthiq), each with one film or still, large, on a mat tinted from the site's inks, and only a name, one line, year and kind, and the way into the case study. it has to make sense without hover and on a phone.
- known weak spots of the comp that the build was asked to fix, not copy: every section below the hero repeating one template, and dark product screenshots fighting the paper.

## the three sites the owner likes (look at all six images at full size)

`/home/stormej/.factory/evidence/bae328d1/build-1/research/ref-dhruvdeora-com-1440.png`, `-390.png`, `ref-yashsehgal-com-1440.png`, `-390.png`, `ref-aniketpawar-com-1440.png`, `-390.png`. what they share: content first, quiet confidence, craft in small details, colour in small deliberate doses, work shown visually. the build should match their level of restraint and finish while having its own idea. (do not open `ref-stormej-me-*`: that is the rejected old site.)

## hard constraints (beat any preference of yours)

- the logo is unchanged: the black rounded tile with the white bolt. do not ask for it to be redrawn or recoloured.
- one design language across every route of the main site and the lab (`/experiments/...`): one set of tokens, type, spacing, motion, header and footer.
- light and dark both designed; WCAG AA text contrast; 390 and 1440 with no sideways scroll; visible keyboard focus; reduced motion respected; loading, empty and error states designed.
- no emoji; only real content (work, projects, posts, the publication and numbers come from the repo or a live fetch).

## what to look at

the capture folder is given in your task message. it holds one png per route, width and scheme (`<route>-<1440|390>-<light|dark>.png`, full page) and a contact sheet per route in `sheets/` (desktop light, desktop dark, phone light, phone dark side by side). start with the sheets for an overview, then open the full-size shots for anything you judge. every route counts: home, work, a work case study, projects, a project, blog, a blog post, publications, the publication, trove, a trove piece, watch, gear, about, privacy, terms, vault, experiments, a 404, a dev states page (empty, loading and error states), the lab index, the lab's strip experiment and its 404.

## how to score

one number out of 10 for the whole site as it renders, where 10 is a site you would put next to the three references without hesitation and 7 is competent but generic. weigh: (1) fidelity to the highlighter spec and its signature devices, (2) one unified language across every route and both apps, (3) typographic hierarchy, spacing rhythm and alignment, (4) polish of details, states and both themes, (5) phone layouts, (6) the work wall, (7) distinctiveness without loudness.

answer in this shape and nothing else:

```
score: <number with one decimal>/10
strongest: <three short bullets>
weakest: <the three changes that would raise your score most, most important first, each naming the route(s) and what exactly is wrong>
```
