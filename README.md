# Personal Website

This repository contains contents related to my website https://rgjha.github.io/

## Pages

| Page | What it is |
| --- | --- |
| `index.html` | Landing page: about, research, publications, talks, notes, projects, photos |
| `cv.html` | CV in HTML (the PDF is `raghav_jha_cv.pdf`) |
| `story.html` | The story behind each paper |
| `publications.html` | "Papers, counted": the animated publication record |
| `flights.html` | "Flights, logged": travel history on a globe |
| `outreach/*/` | Paper explainers (SU(2) magic, Ising scattering, Pauli propagation) |

## Light and dark theme

`js/theme.js` is loaded in the `<head>` of every page. It applies the saved
choice before the page paints, so there is no flash, and turns any element with
`data-theme-toggle` into a switch. The choice is stored in `localStorage` under
`rgjha-theme` and is shared by every page. With no saved choice the site opens
in dark; set `FOLLOW_OS = true` in `js/theme.js` to follow the visitor's system
setting instead. The colours live in CSS variables at the top of
`css/site.css` (`:root` is dark, `:root[data-theme="light"]` is light);
`css/outreach-theme.css` adds the dark palette to the explainers.

## Updating

- **New paper**: copy the first `<li>` inside `<ol id="pub-list">` in
  `index.html` (newest first) and edit it. Numbers and the count update
  themselves. Do the same in `<ol id="cv-pub-list">` in `cv.html`.
- **New talk**: same, in `<ol id="talk-list">` (index) and `<ol id="cv-talk-list">` (CV).
  Only the newest 12 talks show until "Show all" is pressed.
- **New photo**: put the original in `gallery/`, run
  `python3 _tools/make_web_images.py gallery/NAME.jpg`, and add a line to the
  photo grid (the script prints an example).
- Math in titles is typeset with KaTeX: write `$\mathcal{N} = 4$` as usual.

## Files

- `css/site.css`, `css/fonts.css`: styles for index, cv and story
- `js/theme.js`: theme switch (all pages)
- `js/field.js`: the animated lattice behind index, cv and story
- `js/glyphs.js`: the physics drawings beside the name on index (tensor, |ψ⟩, GHZ circuit, NQS, proton, plaquette, formulas); their positions are the `.c-*` rules in `css/site.css`
- `js/site.js`: list numbering and filters, "show all", photo viewer, section highlighting
- `fonts/`: self-hosted Source Serif 4 and IBM Plex Sans (also used by publications.html and flights.html)
- `gallery/web/`: web-sized photos made by `_tools/make_web_images.py`

## Counters

GoatCounter (`index.html`, `cv.html`, `story.html`), the Flag Counter in the
footer of `index.html`, and the visitor badges at the end of the explainers.
