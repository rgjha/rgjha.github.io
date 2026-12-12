# Site update — what changed

(Files and folders starting with `_` are not published by GitHub Pages, so this note and `_tools/` stay private.)

## Look and theme
- `index.html` redesigned in the style of `publications.html`: deep navy and gold, Source Serif 4 + IBM Plex Sans, glass panels, fixed top bar with section highlighting.
- Animated lattice background (`js/field.js`): a wave packet rises from the name on load, the pointer warms nearby sites, a click sends out a ripple; links between excited sites light up. Paused in background tabs; a still frame under "reduce motion".
- Light/dark switch at the top of **every** page (index, cv, story, publications, flights, all three outreach explainers). One saved choice (`localStorage['rgjha-theme']`) is shared across pages. Default is dark; set `FOLLOW_OS = true` in `js/theme.js` to follow the visitor's OS setting instead.
- `cv.html` and `story.html` share the stylesheet with index, so they now match the new look.

## Counters (unchanged)
- GoatCounter script kept on index, cv and story; Flag Counter image kept (now in the footer of index); visitor badges on the explainers untouched.

## Cleaned up
- Removed duplicates: two papers were listed twice on index (Pauli propagation; ADAPT-VQE).
- Fixed broken HTML: unclosed links on index (the "publications.html" and "flights.html" links were swallowing the text after them), nested links, stray closing tags. index 31 → 0 parser errors, cv 50 → 0, story 2 → 0.
- Every paper on index now has an arXiv link (from the data in publications.html) and its journal reference; PDF links unchanged.
- Fixed: `TIFR_270423.pdf` link in cv (was missing `talks/`), `#pipeline` button in the Pauli-propagation explainer (now points to its figure), "Exci- tation", `--`/`---` dashes, typos (eventaully, infomation, ancilliary, simulataneously).
- Removed `contenteditable` from the story boxes (visitors could type into them).
- Photos: 4–17 MB originals were loaded straight into the page (~100 MB). Now 900 px grid images (30–140 KB) and 2000 px lightbox images; originals kept and linked as "Full resolution". New copies carry no GPS data.
- Fonts self-hosted for every page (publications/flights no longer call Google Fonts).
- Absolute `https://rgjha.github.io/...` links in story made relative.

## Removed (not referenced by any live page)
```
BAK/  old/  others/  assets/  styles.css  css/style.css  js/plane.js  vendor/d3/
fonts/bricolage-*  fonts/plexmono-*
```

## To apply
```
cd rgjha.github.io
unzip -o rgjha-site-update.zip
git rm -r BAK old others assets styles.css css/style.css js/plane.js vendor/d3
git rm fonts/bricolage-* fonts/plexmono-*
git add -A
git commit -m "Site redesign: light/dark theme, new landing page, cleanup"
git push
```
