# lilypoint slop audit, 2026-12-24

Asked for by Elliott on 2026-12-24. Surveyed at `4e9975d`. Read-only: nothing below is deleted yet.

**Bottom line:** about 690 lines of source, 421 lines of test helpers nobody imports, 430 lines of repetitive tests and 5,700 lines of old measurements and plans could go. Six bugs are fixed in PR #25, one of which broke the main buttons between the two rooms on the live site.

Counts marked `~` are the reader's estimates of deleted lines minus replacement. The other counts were measured. "Reader" is the Sonnet 5.6 medium agent that read the whole repository; the parent (Opus 5.6) reproduced every bug listed as fixed and spot-checked the "nothing uses it" claims with `git grep`.

## 1. Bugs

### Fixed in [PR #25](https://github.com/emdashii/lilypoint/pull/25), not merged

| Bug | Where |
|---|---|
| **Practice sheet →**, **Open as a sheet →** and **Open in Write** opened an error page (HTTP 414) for anything longer than about one short phrase: the score went in the URL, which the server caps near 10 KB | `collection.js`, both rooms |
| Ctrl+R and Cmd+R replaced the selected phrase before the page reloaded | both rooms |
| Any window resize stopped playback, including a change of height only | both rooms |
| A saved score opened after a lesson labelled every exercise "Exercise 3" | `practice-room.js` |
| From the 21st phrase, LilyPond names contained digits, which LilyPond doesn't allow | `src/export-to-file.ts` |
| A quote or backslash in the title or composer broke the `.ly` file | same |

All but the last two were reproduced in headless Chromium.

### Read, not run, not fixed

- `public/proto/shared/ui.js:64`: if a script fails to load once, PDF download fails until the page is reloaded.
- `public/classic.html:293`: changing the number of phrases discards the settings already chosen.
- `public/classic.html:471`: with storage blocked, the utilities buttons are never connected.
- `public/proto/03-practice.html` has the same Ctrl+R fault.

## 2. The five removals with the best ratio of lines to risk

Each one stands alone. Do it on a branch, and stop if a check fails.

1. **Test helpers nobody imports, 421 lines, low risk.** Delete `tests/setup.ts`, `tests/helpers/mock-data.ts` and `tests/helpers/test-utils.ts`. Only `TESTING_PLAN.md` mentions them, and there is no `bunfig.toml` to preload them. Check: `bun test` runs the same number of tests.
2. **Old measurements and finished test plans, 5,731 lines, low risk.** Delete the six `advisor-plans/*.jsonl` files, `generator-fixes-2026-12-14-prototype.patch`, `TESTING_PLAN.md` and `TESTING_PROGRESS.md`. Keep `generator-fixes-2026-12-14.md`, which ADR 0008 links, and drop its mentions of the data files. Check: `git grep` each name.
3. **Dead code in `src/legacy/`, ~355 lines, low risk.** The `rules` object is never written, about 14 methods are never called, `SpeciesTwo` is imported but never built, and `SpeciesFour` is never imported. Keep the folder: the classic page's utilities and the command line still use it. Check: `bun run typecheck`, and seeded output for species -1 and -2 is identical before and after.
4. **`testVector` and the source generators, ~245 lines, low risk.** Delete `testVector` (`src/types-and-globals.ts:128`), `generateNoteEnum`, `generateNoteVector`, `generateConversionCases` and `getSuffix` (`src/helper-functions.ts:72`), and the `getSuffix` test. Check: `bun run test:all`.
5. **The classic page's developer utilities, ~200 lines, needs a yes.** They print raw note objects and timings to visitors. Removing them leaves only the command line using `src/legacy/`. The Content-Security-Policy hashes in `public/_headers` must change with the script. Check: `bun run build && bun test/site-static.mjs`.

## 3. Kinds of slop

### B1 Dead code
| What | Where | Net | Risk | Evidence | Proof after |
|---|---|---|---|---|---|
| Unused test helpers, whole files | `tests/setup.ts` (35), `tests/helpers/mock-data.ts` (189), `tests/helpers/test-utils.ts` (197) | -421 | low | `git grep -Fw -l -e mock-data` / `test-utils` / `setup.ts` / `resetSeed` / `TEST_CONFIG` → only themselves and `TESTING_PLAN.md`; no `bunfig.toml`, so setup is never preloaded | `bun test` count unchanged |
| Legacy base class rules engine: a `rules` object that is all `false` and never written, plus ~14 `apply*`/`generate*` methods nobody calls | `src/legacy/species.ts` (322 → ~25) | ~-295 | low | `git grep -nE "rules\.[a-zA-Z]+ *=\|\.apply[A-Z][A-Za-z]+\(" -- src/legacy` → one hit, `applyNoUnison` from another dead method | same-seed output of species -1/-2 identical; `test/compare-outputs.sh` |
| `SpeciesTwo` (imported, never constructed) and `SpeciesFour` (never imported) | `src/legacy/species-two.ts`, `species-four.ts`, `write-phrase.ts:8` | -39 | low | `git grep -Fw -l -e SpeciesTwo` → own file, unused import, the .exe | typecheck |
| `m_noSameNote`, `m_onlyUse1Once`, `printImitativeCounterpoint` | `src/legacy/species-one.ts` | ~-20 | low | grep: definitions only | typecheck |
| `testVector` | `src/types-and-globals.ts:128-252` | -125 | low | `git grep -Fw testVector` → definition + the C++ file's own copy | typecheck |
| Source-code generators `generateNoteEnum/Vector/ConversionCases`, and `getSuffix` used only by them and its own test | `src/helper-functions.ts:72-166`, `tests/unit/helper-functions.test.ts` getSuffix block | ~-120 | low | grep of each name → own file (+ C++ twins, + test) | typecheck, `bun test` |
| `printPhraseI/N`, `calculateInterval`, `intervalStrings`, private `getSpeciesName`, unused get/set accessors, constructor overloads | `src/write-phrase.ts:70-96, 231-267, 76-88` | ~-60 | low | `git grep -Fw` per name → `write-phrase.ts` only (C++ header has its own) | typecheck. Keep `getTotalLength`, `getKey`, `getTimeSignature`, `setMode`, `setKey`-free callers |
| Empty `try {}` with a catch, at the top of `main()` | `src/main.ts:10-16` | -7 | low | read | `interactive-cli.test.ts` |
| `flash()` | `public/proto/shared/ui.js:82-88` | -7 | low | `git grep -nw flash` → definition | site build |
| `write.html` stub: Netlify force-301s the path, so the file is never served (live: `HTTP/2 301 location: /`) | `public/write.html` | -14 | low (only matters for a local `serve dist`) | `git grep -n write.html` → redirects, README | site-static |
| `public/favicon/site.webmanifest` (blank names, wrong icon paths) | — | -1 | low | every page links `/site.webmanifest` | site-static |
| `.footnote` CSS | `public/site.css` | ~-3 | low | class scan against all pages/JS | visual |
| Committed Windows binary (190 KB) | `Music Project/counterpoint.exe` | file | low | added in e90f244; README says build with make | — |
| Committed personal tool permissions | `.claude/settings.local.json` | file | low | `git ls-files .claude` | — |

### B1b Developer tools exposed to visitors (product decision)
`classic.html` "utilities" (generate examples / analyze system) prints raw `Note` objects and timings, and hard-codes claims ("major keys", "5 Classical…"). It is the **only visitor path to `src/legacy/`** (the classic form offers species 1-5 only). `src/helper-functions.ts:167-270` + about 75 lines of `classic.html` + its CSS ≈ -200 lines. Risk medium (user-visible). `site-static` checks CSP hashes, so `_headers` must be updated with the inline script.

Reachability answers: `classic.html` yes (about.html:138, about.html timeline, sitemap). `public/proto/` yes (about.html, `/proto/` gallery; robots-disallowed). `src/legacy/` yes, via the classic utilities, the CLI (`-1/-2/-4`) and `compare-runner`.

### B2 Duplication
| What | Where | Net | Risk |
|---|---|---|---|
| Headers and redirect defined twice | `netlify.toml:8-45` duplicates `public/_headers` + `_redirects` (and `_headers` has the CSP, toml does not) | ~-33 | low; verify with `curl -sI` after deploy |
| Key→tonic and scale tables written three times | `write-phrase.ts` `getScaleDegrees`/`convertKeyToNote`, `cantus-firmus.ts` `getTonicNote`/`getScaleDegrees`, `key.ts` | ~-30 | medium (octaves differ by design; not worth it alone) |
| `index.html`/`practice.html` copy the markup of `07`/`08` | README:19 asks to keep in sync by hand | — | recorded; leave, or retire 07/08 |
| Consonant set `[0,3,4,7,8,9]` in engine, species-rules, legacy | | ~-3 | leave; audit independence |

### B3/B4 Impossible-state checks, empty wrappers
- `cantus-firmus.ts` `baseNotes[keyName] || C4`: `getKey()` already threw. -1.
- `renderPhrase` (`render-vexflow.js`, one-line wrapper, one caller, prototype 02). -4.
- `Phrase.setMode` (with fragile `is`/`es` string rewriting): only tests call it (`git grep -n "setMode(" -- src tests`). -5 plus its test.
- `isWithinOctave` backstop: deliberate (ADR 0001).

### B5 Single-value parameters
- `getKey`/`Key` default `mode`, `renderPhrase opts`, `printSvgs pageBreakEvery` (check prototype 05). Not worth touching.

### B6 Stale docs and finished plans
| What | Where | Problem |
|---|---|---|
| "Minor-key fourth species at 12 or 16 bars still fails for most seeds" | README:167 | false since ADR 0008; `generated-species.test.ts` asserts it works |
| "See `CLAUDE.md` for the original prototypes' module layout" | README:165 | no CLAUDE.md (`git ls-files CLAUDE.md` empty) |
| "five scripts" list / "seven built-module scripts" | README:21, 70, 72; `plans/test-quality.md` intro says five | `package.json` `test:built` runs eight |
| Original test design and progress | `TESTING_PLAN.md` (363), `TESTING_PROGRESS.md` (113) | describe files deleted on 2026-07-09; referenced nowhere. -476, low |
| Raw measurement dumps + prototype patch | `advisor-plans/*.jsonl` (~1.55 MB, ~5,100 lines), `…prototype.patch` (162) | -5,300 lines, low; keep `generator-fixes-2026-12-14.md` (ADR 0008 links it) |
| Executed advisor plans | `advisor-plans/{clean-copy,delete-comments,launch-readiness*}` (~1,240 lines) | low; check launch-readiness for open items (unchecked) |
| One-off measurement scripts | `scripts/*.ts` (450 lines); only their own usage headers mention them | ask; useful if the generator changes again |
| `plans/` | ADRs 0001-0003 and README link into them | keep, or move the linked sections into the ADRs before deleting |

### B7 God files
- `practice-room.js` (lessons data, session editor, exercise feed, transport, collection, printing, keyboard) changes for 6+ reasons and is written as 300-600-character lines. The session panel is the clean cut. Not recommended just to clear the item.
- `classic.html`: mostly solved by B1b.

### B8 Types allowing illegal states
- `speciesType: number` (-4, -2, -1, 1-5; unknown silently becomes 1 with a `console.log`).
- A rest is a `Note` with a hidden `C4` pitch; `getNote()` on a rest returns C4.
- `KeyInfo` faked via `as unknown as KeyInfo` in `export-to-file.ts` `convertNoteToOutput`.

### B9 Implicit coupling (no change needed except where a bug follows)
- `core.js` `toLilyPond` regex-patches clefs and tempo into `renderLilyPond` output (relies on exact text and `Phrase\w+`).
- `practice-room.js` finds buttons by their label text (`'Start session'`, `'↻ Reroll'`, `'Skip →'`, `'Save exercise'`); renaming copy silently breaks behavior.
- `studio.js` retry matches error message text.
- abcjs version duplicated in HTML and package.json: guarded by `abc-playback.mjs` (good).

## 4. Tests

### (i) Tied to a real defect
| Test | Commit |
|---|---|
| `audit-regressions.test.ts`, `audit-roadmap.test.ts` (export spelling, ties, suspensions, student rules) | 925fefe (fix + tests together), f3771d7 |
| `cantus-firmus.test.ts` "at least four distinct pitches" | f3e41e3 degenerate two-pitch lines |
| `proto-score-state.mjs` fractional tempo cases | 81128bd |
| `abc-playback.mjs`; multi-tab blocks in `practice-collection/session.mjs`; link-fallback cases in `proto-generation.mjs` | 48c5894 |
| `species-validator.test.ts` outline case, `write-phrase` fully-tied test, `exercise-audit.mjs` rules | 46f7b03, c28f5b0 |
| `species-engine.test.ts` cache cases; long-fourth block in `generated-species.test.ts` | f4bd932, c28f5b0 |
| `compare-runner.test.ts`, `interactive-cli.test.ts` | c3cae33, b47762e (stale output / overwrite) |
| `cpp-input.sh`, `cpp-time-signature.cpp` | 972cb45, c717c21 |
| `comments.test.ts` "comments in HTML" | 4e9975d |

### (ii) No recorded catch, protects something that matters
- `known-examples.test.ts` + 25 Fux fixtures: keeps the validator from over-rejecting.
- `practice-collection.mjs` / `practice-session.mjs` base cases: users' only saved work (ADR 0004).
- `proto-smoke.mjs`: LilyPond/MusicXML/ABC/playback parity. `site-static.mjs`: CSP hashes, analytics privacy (8d090fe).
- `species-validator.test.ts` legal/broken pairs (ADR 0003). `proto-generation.mjs` retry (injected; ADR 0003).
- `tests/e2e/generated-species.test.ts` grid: mostly overlaps the roadmap student grid (stricter profile). `plans/test-quality.md:182` already used that argument to delete 13 tests. Its non-long blocks (~80 lines) are a candidate under (iii) if the historical validator stays covered by known-examples.

### (iii) No recorded catch, could go
| Test | Why nothing is lost | Lines |
|---|---|---|
| `key.test.ts`: constructor, getKeyName, getKeyInfo trio, toString, sharp/flat/signature-property/natural-type blocks | the two "every supported key" tables assert full `toEqual` for all 26 | ~-150 of 230 |
| `export-to-file.test.ts`: "include paper settings / score structure / staff and voice / phrase definitions / header / empty phrase / phrase numbering 1-10" | assert constant strings; `interactive-cli`, `proto-smoke`, 88-pitch round trip cover real output. None checks >20 or escaping, the two bugs that exist | ~-90 |
| `enharmonic-spelling.test.ts`: 60 one-line cases from two loops plus octave/flat-enum duplicates | one table (key → 5 expected tokens) keeps the same assertions. `Note_B4_flat === Note_A4_sharp`, so the "flat enum variants" block tests the same number twice | ~-130 of 213 |
| `note.test.ts` `NoteType enum` block | asserts constants; 88-pitch round trip and cantus tonic table cover numbering. `plans/test-quality.md` kept it on purpose | ~-30 |
| `helper-functions.test.ts` getSuffix | tests dead code (B1) | -22 |
| `phrase.test.ts` | `setMode` has no production caller | -14 |

### Comment ratchet with a `{}` baseline
Confirmed. `no file has more comment lines…` is live (it iterates real counts and requires zero). `the baseline records the current counts` and `the baseline only goes down` iterate over `{}` and cannot fail; the latter also runs `git show` for nothing. Replace all three plus `tests/comment-baseline.json`, `committedBaseline`, `BASELINE_PATH` with `expect(counts()).toEqual({})`: ~-40 lines; README:~77 needs a matching edit. One gap: if `git ls-files` fails, `sourceFiles()` is empty and the check passes vacuously; add `expect(sourceFiles().length).toBeGreaterThan(0)`. The 141-line checker itself is heavy for this rule but works.

## 5. Checked and judged deliberate

- Generator weights, cantus limits, fourth-species broken ties, dead-end cache: ADR 0001, 0008.
- Historical validator looser than student: ADR 0002. Hard-coded test expectations and injected failure: ADR 0003.
- Old fractional-tempo and missing-keyInfo readers, empty storage catches, tab merge code: ADR 0004.
- Two PDF routes, font probes, D-flat minor `K:Abm`: ADR 0005. Prototype 03's three clocks: ADR 0006.
- C++ tree and sharp-only spelling: ADR 0007 (the .exe is not covered).
- Eight prototypes kept live: README:16 and about.html.
- CI is manual only: README.
- `write-phrase.ts`, `fourth-species.ts`, `species-engine.ts` still carry `/** */` comments: JSDoc is exempt by the ratchet (README).

## 6. The reader's bug notes, before checking

Sections 3 and 4 refer to these numbers. Where they differ from section 1, section 1 is right.

### A1. Score handoff links exceed the server's URL limit (HTTP 414). Confirmed live. High.
- `public/proto/shared/collection.js:67` `scoreQuery` puts the whole score as JSON into the query string. Used at `writing-room.js:30` (Practice sheet →), `practice-room.js:230` (Open as a sheet →), `collection-ui.js:20` (Open in Write from Practice). `writing-room.js:39` also `replaceState`s it into the address bar once a saved score is opened, so reload and bookmarks break too.
- Input: the untouched default Write sheet (3 phrases, 4 bars, D minor, species 1-3), click **Practice sheet →**. Expected: Practice opens it. Actual: 414.
- Repro (`bun q.mjs` building the query with `generatePhrase` + `scoreQuery`, then curl):
```
35612 def.q            4129 small.q (one 2-bar species-1 phrase)
def practice.html: 414
small practice.html: 200
limit between 10187 and 10250   (bisected with ?x=aaaa…)
```
- Sizes: one 4-bar species-1 phrase 7,621 chars; default sheet 35,561; 10 phrases 75,067. So roughly anything beyond one short phrase fails. Live `writing-room.js` is byte-identical to the repo.
- Why tests miss it: `test:built` calls the modules directly, never over HTTP.
- Fix direction: hand off through `sessionStorage`/`localStorage` (or `#fragment`, which is not sent to the server). Keep reading `?score=` for old small links. Check ADR 0004.

### A2. Ctrl+R / Cmd+R rerolls the selected phrase, and saves it, before the page reloads. Read, not run. High.
- `public/proto/shared/writing-room.js:115`: the keydown handler never checks `ctrlKey`/`metaKey`. `git grep -nE "ctrlKey|metaKey" -- public` returns nothing.
- Input: focus not in a field, press Ctrl+R. Expected: reload. Actual: `$('reroll').click()` → `update()` → `render()` → `save()` writes the new seed to the URL and sessionStorage; the reload shows a different phrase and the old one is gone.
- Same handler: Cmd/Ctrl+N adds a phrase where the browser delivers it; Ctrl+Space plays. `practice-room.js:232-240` has the same omission (Ctrl+R rerolls, Ctrl+K moves focus, Ctrl+J/N advances).
- Fix: `if(e.ctrlKey||e.metaKey||e.altKey)return;` in both (+2 lines).

### A3. LilyPond export is invalid from the 21st phrase. Output confirmed, not compiled (no lilypond here). Medium.
- `src/export-to-file.ts:121-132` `numberToWord` returns `Phrase21`, giving `topPhrasePhrase21`. LilyPond identifiers cannot contain digits.
- Input: 21 phrases (Write → Add phrase, or >20 kept in Practice) → LilyPond. Real output: `PHRASE VARS [ "topPhraseNineteen", "topPhraseTwenty", "topPhrasePhrase21" ]`.
- Also used by CLI and classic (classic caps at 10).
- Fix: letters-only numbering (A, B, … AA) deletes the word table (-12 lines).

### A4. A quote or backslash in title/composer breaks the .ly file. Output confirmed. Medium.
- `src/export-to-file.ts:21-22` interpolates raw. Input title `Study "A"` → real output `title = "Study "A""`.
- Fix: escape `\` and `"`.

### A5. Saved scores and sessions opened after a lesson are all labelled with the same exercise number. Read, not run. Low-medium.
- `public/proto/shared/practice-room.js:193` `number:sequence||items.length+1`; `openSaved` (:120-126) never resets `sequence`.
- Input: open any lesson (sequence ≥ 3), Back, then Practice on a 3-phrase saved score or Start session. Expected Exercise 1,2,3. Actual "Exercise 3" (or higher) on every card.

### A6. Any window resize stops playback. Read, not run. Medium on phones.
- `writing-room.js:116` `piano.stop();render()`; `practice-room.js:241` `piano.pause()`. No width check.
- Input: play on a phone and scroll so the URL bar collapses (fires `resize`). Also rotating, or the on-screen keyboard. Actual: playback stops. Fix: return early when `innerWidth` is unchanged. Device behavior unchecked.

### A7. Smaller, read not run
| Where | Input → actual | Note |
|---|---|---|
| `public/proto/shared/ui.js:64-76` | script load fails once (offline) → rejected promise stays in `loaded`; PDF download fails until reload | user-reachable |
| `public/classic.html:293-297` | change "number of phrases" → `innerHTML=''` rebuilds every phrase, discarding settings already chosen | user-reachable |
| `public/classic.html:471-497` | storage blocked → `localStorage.getItem` throws; utilities toggle listeners below never attach. ADR 0004 says storage failures are swallowed | edge |
| `public/classic.html:363-400` | example/analyze throws → `console.log` stays overridden (no `finally`) | theoretical |

Checked and not a bug: 16-bar 4/4 generation, all 12 keys × 2 modes × 5 species, seed 5: 0 failures, worst 96 ms. (README:167 says the opposite, see B6.)
