# Notation engraving and export

- **Notation is always dark ink on light paper.** `.score` and `.pages` force a paper background, black ink, and `color-scheme: light` in both themes; engraved music is never inverted for dark mode.
- **ABC uses a unit note length of 1/128** (`ABC_UNIT` is 32 ticks), so every duration the generator can produce is a whole multiple of the unit and no ABC duration needs a fraction.
- **Repeated meter and tempo marks are hidden in the drawing only.** When a phrase has the same meter or tempo as the one before, `draw()` removes the rendered SVG marks, while the parsed abcjs tune keeps the real meter and tempo so audio timing stays right. A tempo change therefore redraws the next phrase too, since it may gain or lose its mark; notes and seeds are kept.
- **PDF has two routes.** `printSvgs()` opens the print dialog with only the music on paper pages; it works for every engraving engine because the browser draws the fonts and glyphs, and it is vector output. `downloadPdf()` uses jsPDF and svg2pdf.js for a direct download, but svg2pdf handles only path-based SVG, so it is offered for Verovio and abcjs output only. VexFlow 5 draws glyphs as text and must print.
- **VexFlow fonts are forced to load.** After injecting the Bravura and Academico `@font-face` rules, `ensureVexFlow()` adds off-screen probe spans in each font, because browsers fetch a face only once text uses it; without them VexFlow would draw before its fonts arrive.
- **A screen reader gets the score's label, not its SVG.** Engraved music is not readable by a screen reader, so the score container has `role="img"` and a descriptive `aria-label`. `inheritColor()` also makes the Verovio and VexFlow SVGs `aria-hidden` without a role. Nothing hides the abcjs SVGs, so they rely on the container alone: keep its role and label. Prototype 05's page container has neither.

`%%score {1 2}` for separate staves is recorded in the [README](../../README.md#ui-prototypes).
