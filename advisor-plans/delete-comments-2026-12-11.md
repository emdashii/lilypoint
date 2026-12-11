# Comment audit, 2026-12-11

Every in-scope comment in lilypoint's own source is gone: 836 comments (1,043 lines) were audited and deleted. 58 decision-record rows were kept as decisions: 42 moved to seven new ADRs in [`docs/adr/`](../docs/adr/), one went into an existing plan, and 16 were already recorded in the README or `plans/`. 24 excuse comments became eight issues ([#9](https://github.com/emdashii/lilypoint/issues/9) to [#16](https://github.com/emdashii/lilypoint/issues/16)). The rest were tautologies or stale. A ratchet in `bun test` now fails any new comment, and `tests/comment-baseline.json` starts empty.

## Scope

The audit covered every tracked `.ts`, `.js`, `.mjs`, `.css`, `.html` (markup, inline scripts, and inline styles), `.cpp`, `.h`, `.sh`, and `Makefile` file: `src/`, `public/`, `tests/`, `test/`, `plans/mutation-audit/`, and the C++ reference in `Music Project/`. It skipped Markdown, data and config files (JSON, TOML, YAML, `_headers`, `_redirects`, `site.webmanifest`), the LilyPond fixtures in `tests/fixtures/` (test data), the committed `counterpoint.exe`, `node_modules/`, and `dist/`.

JSDoc blocks attached to a declaration (139 blocks, 333 lines) are out of scope, as docstrings are: TypeScript's language service reads them for hover and completion. A `/** */` block that is not attached to a declaration is an ordinary comment and was audited. See [Judgment calls](#judgment-calls).

Line numbers refer to `main` at `2ae2bbd`, before the deletions. A row with a range covers adjacent single-line comments or one block comment.

## Counts

| Category | Comments | Lines |
|---|---:|---:|
| Tautology | 640 | 662 |
| Excuse | 24 | 36 |
| Stale | 67 | 233 |
| Decision Record | 105 | 112 |
| **Total** | **836** | **1043** |

Decision Record rows: 42 moved to new ADRs 0001 to 0007, 1 added to [plans/test-quality.md](../plans/test-quality.md#mutation-audit-3-november-2026) (how to run the mutation harness), and 16 deleted because the README or a plan already records them.

New ADRs:

- [0001](../docs/adr/0001-generator-search-rules.md): generator search rules (cantus range, spacing cap, dissonance exits, tie weights, suspension lookahead).
- [0002](../docs/adr/0002-historical-validator-follows-fux.md): the historical validator follows Fux's own examples.
- [0003](../docs/adr/0003-tests-use-independent-expectations.md): tests use independent expectations and legal controls.
- [0004](../docs/adr/0004-saved-state-stays-readable.md): saved state stays readable, and browser storage is optional.
- [0005](../docs/adr/0005-notation-engraving-and-export.md): notation engraving and export.
- [0006](../docs/adr/0006-playback-timing-has-one-source.md): playback timing has one source.
- [0007](../docs/adr/0007-cpp-reference-matches-typescript.md): the C++ reference reproduces the TypeScript output.

Issues:

- [#9](https://github.com/emdashii/lilypoint/issues/9) Split LilyPond rendering from file writing in the exporter (5 comments).
- [#10](https://github.com/emdashii/lilypoint/issues/10) Remove the unused counterpoint array from the test mock data.
- [#11](https://github.com/emdashii/lilypoint/issues/11) C++ reference: delete the unused code-generator functions.
- [#12](https://github.com/emdashii/lilypoint/issues/12) C++ reference: second species is a shortcut.
- [#13](https://github.com/emdashii/lilypoint/issues/13) C++ reference: finish or delete the unfinished species classes.
- [#14](https://github.com/emdashii/lilypoint/issues/14) C++ reference: the use-a-unison-once rule never worked.
- [#15](https://github.com/emdashii/lilypoint/issues/15) C++ reference: validate prompted input and time signatures.
- [#16](https://github.com/emdashii/lilypoint/issues/16) C++ reference: `calculateInterval` is only correct for first species.

## Tool comments left in place

One: the shebang at `test/compare-outputs.sh:1`. The source has no lint or type directives, license headers, or `@ts-check` files.

## Lines

| Measure | Lines |
|---|---:|
| Comment lines deleted this run | 1,043 |
| Net source lines removed (comments that trailed code leave their line) | 846 |
| Comment lines still allowed by the baseline | 0 |
| Further lines shed if every remaining comment goes | 0 (plus 333 JSDoc lines, if they are ever brought into scope) |

## The ratchet

`tests/comments.test.ts` runs under `bun test`, so `bun run test:all` and the manual CI workflow both run it. `tests/helpers/comments.ts` finds comments with the TypeScript parser for `.ts`, `.js`, `.mjs`, and inline scripts, so `//` inside a string or regex literal is never miscounted. CSS, C++, and shell use regex scanners that blank string literals first. Three tests:

- No file has more comment lines than `tests/comment-baseline.json` allows (0 when absent).
- The baseline matches the current counts, so a deletion must lower it.
- The baseline is not higher than the copy on `origin/main` (skipped until the baseline is on `main`).

The failure message says to delete the comment, or move its decision to an ADR in `docs/adr/`. `bun tests/helpers/comments.ts` lists every comment it sees, with its kind (`comment`, `doc`, or `tool`).

## Judgment calls

- **JSDoc is out of scope.** The settled rule puts docstrings out of scope; in TypeScript and JavaScript, JSDoc attached to a declaration plays that role. The ratchet asks the TypeScript parser which blocks are attached, so a free-floating `/** */` still counts.
- **The C++ reference is in scope.** `Music Project/` is the repository's own code and is still maintained for `test/compare-outputs.sh`. Its 219 comments (420 lines) were audited like the rest, and it still compiles (`g++ -std=c++17 -fsyntax-only *.cpp`). `counterpoint.exe` was not rebuilt.
- **Commented-out code is Stale.**
- **Inline-script CSP hashes changed.** Deleting comments inside seven inline `<script>` blocks (`classic.html` and prototypes 01 to 06) changed their SHA-256 hashes, so `public/_headers` carries the new hashes. `test/site-static.mjs` checks them.
- **Possible bugs seen, not filed.** `applyLimitConsecutiveIntervals` in `src/legacy/species.ts` compares stored intervals that are not reduced mod 12 with a mod-12 interval. `tests/setup.ts` is not preloaded or imported by anything, so it looks dead.

## Comments

| File:line | Category | Action | Record |
|---|---|---|---|
| `Music Project/ExportToFile.cpp:9` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:14` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:19` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:22` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:28` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:30` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:32` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:41` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:44` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:49` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:51` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:54` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:63` | Stale | Deleted |  |
| `Music Project/ExportToFile.cpp:65` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:68` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:70` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:72` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:77` | Stale | Deleted |  |
| `Music Project/ExportToFile.cpp:78` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:82` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:84` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:87` | Stale | Deleted |  |
| `Music Project/ExportToFile.cpp:88` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:92` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:94` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:100` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:103` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:108` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:112` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:115` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:119` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:123` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:127` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:137` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:141` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:146` | Tautology | Deleted |  |
| `Music Project/ExportToFile.cpp:147-188` | Stale | Deleted |  |
| `Music Project/ExportToFile.h:9` | Tautology | Deleted |  |
| `Music Project/ExportToFile.h:12` | Tautology | Deleted |  |
| `Music Project/ExportToFile.h:15` | Tautology | Deleted |  |
| `Music Project/ExportToFile.h:17` | Tautology | Deleted |  |
| `Music Project/ExportToFile.h:20` | Tautology | Deleted |  |
| `Music Project/ExportToFile.h:27` | Tautology | Deleted |  |
| `Music Project/ExportToFile.h:31` | Tautology | Deleted |  |
| `Music Project/ExportToFile.h:35` | Tautology | Deleted |  |
| `Music Project/ExportToFile.h:38` | Tautology | Deleted |  |
| `Music Project/ExportToFile.h:40` | Tautology | Deleted |  |
| `Music Project/ExportToFile.h:42` | Tautology | Deleted |  |
| `Music Project/ExportToFile.h:44` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:35-38` | Excuse | Deleted; filed an issue | [#11](https://github.com/emdashii/lilypoint/issues/11) |
| `Music Project/HelperFunctions.cpp:46` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:50` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:53` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:56` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:58` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:64` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:69-72` | Excuse | Deleted; filed an issue | [#11](https://github.com/emdashii/lilypoint/issues/11) |
| `Music Project/HelperFunctions.cpp:80` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:84` | Stale | Deleted |  |
| `Music Project/HelperFunctions.cpp:85` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:88` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:91` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:93` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:99` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:104-107` | Excuse | Deleted; filed an issue | [#11](https://github.com/emdashii/lilypoint/issues/11) |
| `Music Project/HelperFunctions.cpp:117` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:121` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:125-129` | Stale | Deleted |  |
| `Music Project/HelperFunctions.cpp:131` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:134` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:138` | Decision Record | Moved to new ADR | [ADR 0007](../docs/adr/0007-cpp-reference-matches-typescript.md) |
| `Music Project/HelperFunctions.cpp:139` | Stale | Deleted |  |
| `Music Project/HelperFunctions.cpp:140` | Stale | Deleted |  |
| `Music Project/HelperFunctions.cpp:141` | Stale | Deleted |  |
| `Music Project/HelperFunctions.cpp:142` | Stale | Deleted |  |
| `Music Project/HelperFunctions.cpp:143` | Stale | Deleted |  |
| `Music Project/HelperFunctions.cpp:146` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:151-154` | Excuse | Deleted; filed an issue | [#11](https://github.com/emdashii/lilypoint/issues/11) |
| `Music Project/HelperFunctions.cpp:189` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:191` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:202` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:209` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:213` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.cpp:215-232` | Stale | Deleted |  |
| `Music Project/HelperFunctions.cpp:283` | Stale | Deleted |  |
| `Music Project/HelperFunctions.h:6` | Excuse | Deleted; filed an issue | [#15](https://github.com/emdashii/lilypoint/issues/15) |
| `Music Project/HelperFunctions.h:10` | Excuse | Deleted; filed an issue | [#11](https://github.com/emdashii/lilypoint/issues/11) |
| `Music Project/HelperFunctions.h:16` | Tautology | Deleted |  |
| `Music Project/HelperFunctions.h:18` | Tautology | Deleted |  |
| `Music Project/Main.cpp:1-8` | Tautology | Deleted |  |
| `Music Project/Main.cpp:10-57` | Stale | Deleted |  |
| `Music Project/Main.cpp:59` | Tautology | Deleted |  |
| `Music Project/Main.cpp:60-75` | Tautology | Deleted |  |
| `Music Project/Main.cpp:88` | Tautology | Deleted |  |
| `Music Project/Main.cpp:100` | Tautology | Deleted |  |
| `Music Project/Main.cpp:134` | Tautology | Deleted |  |
| `Music Project/Phrase.cpp:4` | Tautology | Deleted |  |
| `Music Project/Phrase.cpp:7` | Excuse | Deleted; filed an issue | [#15](https://github.com/emdashii/lilypoint/issues/15) |
| `Music Project/Phrase.cpp:12` | Tautology | Deleted |  |
| `Music Project/Phrase.cpp:17` | Excuse | Deleted; filed an issue | [#15](https://github.com/emdashii/lilypoint/issues/15) |
| `Music Project/Phrase.cpp:22` | Tautology | Deleted |  |
| `Music Project/Phrase.cpp:27` | Tautology | Deleted |  |
| `Music Project/Phrase.cpp:28` | Tautology | Deleted |  |
| `Music Project/Phrase.cpp:29` | Tautology | Deleted |  |
| `Music Project/Phrase.cpp:33` | Tautology | Deleted |  |
| `Music Project/Phrase.cpp:36` | Tautology | Deleted |  |
| `Music Project/Phrase.cpp:39` | Tautology | Deleted |  |
| `Music Project/Phrase.cpp:42` | Tautology | Deleted |  |
| `Music Project/Phrase.h:9` | Tautology | Deleted |  |
| `Music Project/Phrase.h:12` | Tautology | Deleted |  |
| `Music Project/Phrase.h:18` | Tautology | Deleted |  |
| `Music Project/Phrase.h:30` | Tautology | Deleted |  |
| `Music Project/SpeciesFour.h:5` | Excuse | Deleted; filed an issue | [#13](https://github.com/emdashii/lilypoint/issues/13) |
| `Music Project/SpeciesFour.h:12-17` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:18` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:20` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:21` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:22` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:23` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:24` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:25` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:27` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:36` | Excuse | Deleted; filed an issue | [#14](https://github.com/emdashii/lilypoint/issues/14) |
| `Music Project/SpeciesOne.cpp:42` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:43` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:44` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:45` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:46` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:47` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:55` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:60` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:67` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:79` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:82` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:98` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:115` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:152` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:161` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:164` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:166` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:169` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:174` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:177` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:179` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:182` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:189` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:195` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:205` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:212` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.cpp:222` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:232` | Stale | Deleted |  |
| `Music Project/SpeciesOne.cpp:239` | Stale | Deleted |  |
| `Music Project/SpeciesOne.h:7` | Excuse | Deleted; filed an issue | [#13](https://github.com/emdashii/lilypoint/issues/13) |
| `Music Project/SpeciesOne.h:15` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.h:16` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.h:17` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.h:27` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.h:28` | Tautology | Deleted |  |
| `Music Project/SpeciesOne.h:42` | Tautology | Deleted |  |
| `Music Project/SpeciesTwo.cpp:22` | Excuse | Deleted; filed an issue | [#12](https://github.com/emdashii/lilypoint/issues/12) |
| `Music Project/SpeciesTwo.h:5` | Excuse | Deleted; filed an issue | [#13](https://github.com/emdashii/lilypoint/issues/13) |
| `Music Project/SpeciesTwo.h:11-16` | Stale | Deleted |  |
| `Music Project/TypesAndGlobals.h:2-8` | Decision Record | Moved to new ADR | [ADR 0007](../docs/adr/0007-cpp-reference-matches-typescript.md) |
| `Music Project/TypesAndGlobals.h:10` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:11` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:12` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:13` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:14` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:15` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:16` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:17` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:18` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:19` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:20` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:21` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:22` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:23` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:24` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:25` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:26` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:27` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:31` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:43` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:48` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:65` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:82` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:99` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:116` | Tautology | Deleted |  |
| `Music Project/TypesAndGlobals.h:133` | Tautology | Deleted |  |
| `Music Project/WritePhrase.cpp:25` | Tautology | Deleted |  |
| `Music Project/WritePhrase.cpp:28` | Tautology | Deleted |  |
| `Music Project/WritePhrase.cpp:74` | Stale | Deleted |  |
| `Music Project/WritePhrase.cpp:75` | Stale | Deleted |  |
| `Music Project/WritePhrase.cpp:80` | Stale | Deleted |  |
| `Music Project/WritePhrase.cpp:209` | Tautology | Deleted |  |
| `Music Project/WritePhrase.cpp:212` | Stale | Deleted |  |
| `Music Project/WritePhrase.cpp:214` | Decision Record | Moved to new ADR | [ADR 0007](../docs/adr/0007-cpp-reference-matches-typescript.md) |
| `Music Project/WritePhrase.cpp:221` | Tautology | Deleted |  |
| `Music Project/WritePhrase.cpp:296` | Tautology | Deleted |  |
| `Music Project/WritePhrase.cpp:304` | Tautology | Deleted |  |
| `Music Project/WritePhrase.cpp:311` | Tautology | Deleted |  |
| `Music Project/WritePhrase.cpp:318` | Excuse | Deleted; filed an issue | [#12](https://github.com/emdashii/lilypoint/issues/12) |
| `Music Project/WritePhrase.cpp:319-357` | Stale | Deleted |  |
| `Music Project/WritePhrase.cpp:360` | Excuse | Deleted; filed an issue | [#12](https://github.com/emdashii/lilypoint/issues/12) |
| `Music Project/WritePhrase.cpp:368` | Excuse | Deleted; filed an issue | [#12](https://github.com/emdashii/lilypoint/issues/12) |
| `Music Project/WritePhrase.cpp:369-373` | Stale | Deleted |  |
| `Music Project/WritePhrase.h:7` | Excuse | Deleted; filed an issue | [#13](https://github.com/emdashii/lilypoint/issues/13) |
| `Music Project/WritePhrase.h:12` | Tautology | Deleted |  |
| `Music Project/WritePhrase.h:14` | Stale | Deleted |  |
| `Music Project/WritePhrase.h:15` | Stale | Deleted |  |
| `Music Project/WritePhrase.h:31` | Excuse | Deleted; filed an issue | [#16](https://github.com/emdashii/lilypoint/issues/16) |
| `Music Project/WritePhrase.h:36` | Tautology | Deleted |  |
| `Music Project/WritePhrase.h:38` | Tautology | Deleted |  |
| `Music Project/WritePhrase.h:45` | Tautology | Deleted |  |
| `Music Project/WritePhrase.h:47` | Tautology | Deleted |  |
| `Music Project/xorshift32.h:9-12` | Decision Record | Moved to new ADR | [ADR 0007](../docs/adr/0007-cpp-reference-matches-typescript.md) |
| `plans/mutation-audit/mutations.mjs:1-2` | Tautology | Deleted |  |
| `plans/mutation-audit/mutations.mjs:3` | Tautology | Deleted |  |
| `plans/mutation-audit/output-grid.ts:1` | Tautology | Deleted |  |
| `plans/mutation-audit/output-grid.ts:2-3` | Decision Record | Deleted; already recorded | [test quality, still not caught](../plans/test-quality.md#still-not-caught) |
| `plans/mutation-audit/run.mjs:1` | Tautology | Deleted |  |
| `plans/mutation-audit/run.mjs:2-3` | Decision Record | Added to an existing plan | [test quality, mutation audit](../plans/test-quality.md#mutation-audit-3-november-2026) |
| `plans/mutation-audit/run.mjs:4-6` | Tautology | Deleted |  |
| `public/classic.html:197` | Tautology | Deleted |  |
| `public/classic.html:206` | Stale | Deleted |  |
| `public/classic.html:217` | Tautology | Deleted |  |
| `public/classic.html:220` | Tautology | Deleted |  |
| `public/classic.html:241` | Tautology | Deleted |  |
| `public/classic.html:246` | Tautology | Deleted |  |
| `public/classic.html:259` | Tautology | Deleted |  |
| `public/classic.html:289` | Tautology | Deleted |  |
| `public/classic.html:301` | Tautology | Deleted |  |
| `public/classic.html:306` | Tautology | Deleted |  |
| `public/classic.html:309` | Tautology | Deleted |  |
| `public/classic.html:374` | Tautology | Deleted |  |
| `public/classic.html:379` | Tautology | Deleted |  |
| `public/classic.html:416` | Tautology | Deleted |  |
| `public/classic.html:421` | Tautology | Deleted |  |
| `public/classic.html:437` | Tautology | Deleted |  |
| `public/classic.html:453` | Tautology | Deleted |  |
| `public/classic.html:459` | Tautology | Deleted |  |
| `public/classic.html:462` | Tautology | Deleted |  |
| `public/classic.html:465` | Tautology | Deleted |  |
| `public/classic.html:468` | Tautology | Deleted |  |
| `public/classic.html:473` | Tautology | Deleted |  |
| `public/classic.html:478` | Tautology | Deleted |  |
| `public/classic.html:481` | Tautology | Deleted |  |
| `public/classic.html:495` | Tautology | Deleted |  |
| `public/classic.html:497` | Tautology | Deleted |  |
| `public/classic.html:508` | Tautology | Deleted |  |
| `public/classic.html:512` | Tautology | Deleted |  |
| `public/classic.html:525` | Tautology | Deleted |  |
| `public/classic.html:528` | Tautology | Deleted |  |
| `public/classic.html:545` | Tautology | Deleted |  |
| `public/classic.html:548` | Tautology | Deleted |  |
| `public/index.html:2` | Tautology | Deleted |  |
| `public/practice.html:2` | Tautology | Deleted |  |
| `public/proto/01-sheet.html:44` | Tautology | Deleted |  |
| `public/proto/01-sheet.html:112` | Tautology | Deleted |  |
| `public/proto/01-sheet.html:154` | Decision Record | Moved to new ADR | [ADR 0006](../docs/adr/0006-playback-timing-has-one-source.md) |
| `public/proto/02-deck.html:98` | Tautology | Deleted |  |
| `public/proto/02-deck.html:212` | Tautology | Deleted |  |
| `public/proto/03-practice.html:126` | Stale | Deleted |  |
| `public/proto/03-practice.html:129` | Tautology | Deleted |  |
| `public/proto/03-practice.html:170` | Tautology | Deleted |  |
| `public/proto/03-practice.html:240` | Tautology | Deleted |  |
| `public/proto/04-sentence.html:71` | Tautology | Deleted |  |
| `public/proto/05-workbook.html:125` | Tautology | Deleted |  |
| `public/proto/06-roll.html:100` | Tautology | Deleted |  |
| `public/proto/06-roll.html:139` | Tautology | Deleted |  |
| `public/proto/07-studio.html:2` | Tautology | Deleted |  |
| `public/proto/08-lessons.html:2` | Tautology | Deleted |  |
| `public/proto/shared/collection.js:54` | Decision Record | Moved to new ADR | [ADR 0004](../docs/adr/0004-saved-state-stays-readable.md) |
| `public/proto/shared/core.js:1-2` | Tautology | Deleted |  |
| `public/proto/shared/core.js:30` | Tautology | Deleted |  |
| `public/proto/shared/core.js:94` | Tautology | Deleted |  |
| `public/proto/shared/core.js:108` | Decision Record | Moved to new ADR | [ADR 0004](../docs/adr/0004-saved-state-stays-readable.md) |
| `public/proto/shared/core.js:125` | Tautology | Deleted |  |
| `public/proto/shared/notation.js:1` | Tautology | Deleted |  |
| `public/proto/shared/notation.js:27` | Tautology | Deleted |  |
| `public/proto/shared/notation.js:112` | Tautology | Deleted |  |
| `public/proto/shared/notation.js:113` | Decision Record | Moved to new ADR | [ADR 0005](../docs/adr/0005-notation-engraving-and-export.md) |
| `public/proto/shared/notation.js:175` | Tautology | Deleted |  |
| `public/proto/shared/pdf.js:1-7` | Decision Record | Moved to new ADR | [ADR 0005](../docs/adr/0005-notation-engraving-and-export.md) |
| `public/proto/shared/playback.js:1-2` | Decision Record | Moved to new ADR | [ADR 0006](../docs/adr/0006-playback-timing-has-one-source.md) |
| `public/proto/shared/playback.js:99` | Decision Record | Moved to new ADR | [ADR 0006](../docs/adr/0006-playback-timing-has-one-source.md) |
| `public/proto/shared/practice-room.js:78` | Decision Record | Deleted; already recorded | [README, deliberate practice](../README.md#deliberate-practice-sessions) |
| `public/proto/shared/practice-room.js:168` | Decision Record | Deleted; already recorded | [README, UI prototypes](../README.md#ui-prototypes) |
| `public/proto/shared/render-verovio.js:1-2` | Decision Record | Moved to new ADR | [ADR 0006](../docs/adr/0006-playback-timing-has-one-source.md) |
| `public/proto/shared/render-vexflow.js:1-3` | Tautology | Deleted |  |
| `public/proto/shared/render-vexflow.js:19` | Decision Record | Moved to new ADR | [ADR 0005](../docs/adr/0005-notation-engraving-and-export.md) |
| `public/proto/shared/render-vexflow.js:63` | Tautology | Deleted |  |
| `public/proto/shared/render-vexflow.js:87` | Tautology | Deleted |  |
| `public/proto/shared/render-vexflow.js:92` | Tautology | Deleted |  |
| `public/proto/shared/render-vexflow.js:114` | Tautology | Deleted |  |
| `public/proto/shared/studio.css:1` | Tautology | Deleted |  |
| `public/proto/shared/studio.js:22` | Decision Record | Deleted; already recorded | [README, UI prototypes](../README.md#ui-prototypes) |
| `public/proto/shared/studio.js:35` | Decision Record | Moved to new ADR | [ADR 0005](../docs/adr/0005-notation-engraving-and-export.md) |
| `public/proto/shared/studio.js:45` | Tautology | Deleted |  |
| `public/proto/shared/studio.js:80` | Decision Record | Moved to new ADR | [ADR 0006](../docs/adr/0006-playback-timing-has-one-source.md) |
| `public/proto/shared/studio.js:179` | Tautology | Deleted |  |
| `public/proto/shared/tokens.css:1-2` | Decision Record | Moved to new ADR | [ADR 0004](../docs/adr/0004-saved-state-stays-readable.md) |
| `public/proto/shared/tokens.css:28` | Tautology | Deleted |  |
| `public/proto/shared/tokens.css:57` | Decision Record | Moved to new ADR | [ADR 0005](../docs/adr/0005-notation-engraving-and-export.md) |
| `public/proto/shared/tokens.css:65` | Tautology | Deleted |  |
| `public/proto/shared/ui.js:1` | Tautology | Deleted |  |
| `public/proto/shared/ui.js:28` | Tautology | Deleted |  |
| `public/proto/shared/ui.js:29` | Decision Record | Moved to new ADR | [ADR 0004](../docs/adr/0004-saved-state-stays-readable.md) |
| `public/proto/shared/ui.js:31` | Decision Record | Moved to new ADR | [ADR 0004](../docs/adr/0004-saved-state-stays-readable.md) |
| `public/proto/shared/ui.js:40` | Decision Record | Moved to new ADR | [ADR 0004](../docs/adr/0004-saved-state-stays-readable.md) |
| `public/proto/shared/ui.js:60` | Decision Record | Moved to new ADR | [ADR 0005](../docs/adr/0005-notation-engraving-and-export.md) |
| `public/proto/shared/writing-room.js:14` | Decision Record | Deleted; already recorded | [README, UI prototypes](../README.md#ui-prototypes) |
| `public/proto/shared/writing-room.js:19` | Decision Record | Moved to new ADR | [ADR 0004](../docs/adr/0004-saved-state-stays-readable.md) |
| `public/proto/shared/writing-room.js:41` | Decision Record | Moved to new ADR | [ADR 0004](../docs/adr/0004-saved-state-stays-readable.md) |
| `public/proto/shared/writing-room.js:42` | Decision Record | Moved to new ADR | [ADR 0004](../docs/adr/0004-saved-state-stays-readable.md) |
| `public/proto/shared/writing-room.js:62` | Decision Record | Moved to new ADR | [ADR 0005](../docs/adr/0005-notation-engraving-and-export.md) |
| `public/proto/shared/writing-room.js:97` | Decision Record | Moved to new ADR | [ADR 0004](../docs/adr/0004-saved-state-stays-readable.md) |
| `public/site.css:1` | Tautology | Deleted |  |
| `public/style.css:25` | Tautology | Deleted |  |
| `public/style.css:26` | Tautology | Deleted |  |
| `public/style.css:31` | Tautology | Deleted |  |
| `public/style.css:32` | Tautology | Deleted |  |
| `public/style.css:36` | Tautology | Deleted |  |
| `public/style.css:41` | Tautology | Deleted |  |
| `public/style.css:42` | Tautology | Deleted |  |
| `public/style.css:46` | Tautology | Deleted |  |
| `public/style.css:57` | Tautology | Deleted |  |
| `public/style.css:105` | Tautology | Deleted |  |
| `public/style.css:212` | Tautology | Deleted |  |
| `public/style.css:257` | Tautology | Deleted |  |
| `public/style.css:266` | Tautology | Deleted |  |
| `public/style.css:344` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:43` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:45` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:46` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:57` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:62` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:91-92` | Decision Record | Moved to new ADR | [ADR 0001](../docs/adr/0001-generator-search-rules.md) |
| `src/cantus-firmus.ts:112` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:144-145` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:154` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:180` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:185` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:187` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:191` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:200` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:206` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:211` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:220-221` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:244` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:252` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:295` | Tautology | Deleted |  |
| `src/cantus-firmus.ts:323-324` | Decision Record | Deleted; already recorded | [exercise audit](../plans/exercise-audit.md) |
| `src/cantus-firmus.ts:326-327` | Decision Record | Deleted; already recorded | [exercise audit](../plans/exercise-audit.md) |
| `src/compare-runner.ts:33` | Tautology | Deleted |  |
| `src/compare-runner.ts:43` | Stale | Deleted |  |
| `src/compare-runner.ts:49` | Excuse | Deleted; filed an issue | [#9](https://github.com/emdashii/lilypoint/issues/9) |
| `src/export-to-file.ts:33` | Tautology | Deleted |  |
| `src/export-to-file.ts:39` | Tautology | Deleted |  |
| `src/export-to-file.ts:77` | Tautology | Deleted |  |
| `src/export-to-file.ts:80` | Tautology | Deleted |  |
| `src/export-to-file.ts:90` | Tautology | Deleted |  |
| `src/export-to-file.ts:96` | Tautology | Deleted |  |
| `src/export-to-file.ts:102` | Tautology | Deleted |  |
| `src/export-to-file.ts:107` | Tautology | Deleted |  |
| `src/export-to-file.ts:108` | Tautology | Deleted |  |
| `src/export-to-file.ts:110` | Tautology | Deleted |  |
| `src/export-to-file.ts:114` | Tautology | Deleted |  |
| `src/export-to-file.ts:119` | Tautology | Deleted |  |
| `src/export-to-file.ts:120` | Tautology | Deleted |  |
| `src/export-to-file.ts:122` | Tautology | Deleted |  |
| `src/export-to-file.ts:128` | Tautology | Deleted |  |
| `src/export-to-file.ts:149` | Tautology | Deleted |  |
| `src/export-to-file.ts:153` | Tautology | Deleted |  |
| `src/export-to-file.ts:156` | Tautology | Deleted |  |
| `src/export-to-file.ts:161` | Tautology | Deleted |  |
| `src/export-to-file.ts:164` | Tautology | Deleted |  |
| `src/export-to-file.ts:171` | Tautology | Deleted |  |
| `src/export-to-file.ts:186` | Tautology | Deleted |  |
| `src/export-to-file.ts:240` | Tautology | Deleted |  |
| `src/helper-functions.ts:7` | Tautology | Deleted |  |
| `src/helper-functions.ts:9` | Tautology | Deleted |  |
| `src/helper-functions.ts:16` | Tautology | Deleted |  |
| `src/helper-functions.ts:45` | Tautology | Deleted |  |
| `src/helper-functions.ts:162` | Tautology | Deleted |  |
| `src/helper-functions.ts:164` | Tautology | Deleted |  |
| `src/helper-functions.ts:170` | Tautology | Deleted |  |
| `src/helper-functions.ts:199` | Tautology | Deleted |  |
| `src/helper-functions.ts:220` | Tautology | Deleted |  |
| `src/helper-functions.ts:222` | Tautology | Deleted |  |
| `src/helper-functions.ts:228` | Tautology | Deleted |  |
| `src/helper-functions.ts:254` | Tautology | Deleted |  |
| `src/key.ts:34` | Tautology | Deleted |  |
| `src/key.ts:66` | Tautology | Deleted |  |
| `src/legacy/species.ts:15` | Tautology | Deleted |  |
| `src/legacy/species.ts:17` | Tautology | Deleted |  |
| `src/legacy/species.ts:19` | Tautology | Deleted |  |
| `src/legacy/species.ts:28` | Tautology | Deleted |  |
| `src/legacy/species.ts:38` | Tautology | Deleted |  |
| `src/legacy/species.ts:77` | Tautology | Deleted |  |
| `src/legacy/species.ts:80` | Tautology | Deleted |  |
| `src/legacy/species.ts:86` | Tautology | Deleted |  |
| `src/legacy/species.ts:93-94` | Tautology | Deleted |  |
| `src/legacy/species.ts:98` | Tautology | Deleted |  |
| `src/legacy/species.ts:102` | Tautology | Deleted |  |
| `src/legacy/species.ts:105` | Tautology | Deleted |  |
| `src/legacy/species.ts:115` | Tautology | Deleted |  |
| `src/legacy/species.ts:124` | Stale | Deleted |  |
| `src/legacy/species.ts:134` | Tautology | Deleted |  |
| `src/legacy/species.ts:150` | Tautology | Deleted |  |
| `src/legacy/species.ts:164-165` | Tautology | Deleted |  |
| `src/legacy/species.ts:175` | Tautology | Deleted |  |
| `src/legacy/species.ts:178` | Tautology | Deleted |  |
| `src/legacy/species.ts:188` | Tautology | Deleted |  |
| `src/legacy/species.ts:191` | Tautology | Deleted |  |
| `src/legacy/species.ts:199` | Tautology | Deleted |  |
| `src/legacy/species.ts:205` | Tautology | Deleted |  |
| `src/legacy/species.ts:209` | Tautology | Deleted |  |
| `src/legacy/species.ts:211` | Tautology | Deleted |  |
| `src/legacy/species.ts:226` | Tautology | Deleted |  |
| `src/legacy/species.ts:228` | Tautology | Deleted |  |
| `src/legacy/species.ts:234` | Tautology | Deleted |  |
| `src/legacy/species.ts:247` | Tautology | Deleted |  |
| `src/legacy/species.ts:256` | Tautology | Deleted |  |
| `src/legacy/species.ts:258` | Tautology | Deleted |  |
| `src/legacy/species.ts:265` | Tautology | Deleted |  |
| `src/legacy/species.ts:277` | Tautology | Deleted |  |
| `src/legacy/species.ts:289` | Tautology | Deleted |  |
| `src/legacy/species.ts:295` | Tautology | Deleted |  |
| `src/legacy/species.ts:308` | Tautology | Deleted |  |
| `src/legacy/species.ts:311` | Tautology | Deleted |  |
| `src/legacy/species.ts:313` | Tautology | Deleted |  |
| `src/legacy/species.ts:327` | Tautology | Deleted |  |
| `src/legacy/species.ts:335` | Tautology | Deleted |  |
| `src/legacy/species.ts:344` | Tautology | Deleted |  |
| `src/legacy/species.ts:353` | Tautology | Deleted |  |
| `src/legacy/species.ts:356` | Tautology | Deleted |  |
| `src/main.ts:9` | Stale | Deleted |  |
| `src/main.ts:10` | Stale | Deleted |  |
| `src/main.ts:17` | Tautology | Deleted |  |
| `src/main.ts:60` | Tautology | Deleted |  |
| `src/species-engine.ts:70` | Decision Record | Moved to new ADR | [ADR 0001](../docs/adr/0001-generator-search-rules.md) |
| `src/species-engine.ts:74` | Tautology | Deleted |  |
| `src/species-engine.ts:146` | Tautology | Deleted |  |
| `src/species-engine.ts:149` | Tautology | Deleted |  |
| `src/species-engine.ts:160-161` | Decision Record | Deleted; already recorded | [counterpoint audit](../plans/counterpoint-audit.md#numbered-work-completed-in-order) |
| `src/species-engine.ts:180` | Tautology | Deleted |  |
| `src/species-engine.ts:187` | Tautology | Deleted |  |
| `src/species-engine.ts:227` | Tautology | Deleted |  |
| `src/species-engine.ts:232` | Tautology | Deleted |  |
| `src/species-engine.ts:242-243` | Decision Record | Moved to new ADR | [ADR 0001](../docs/adr/0001-generator-search-rules.md) |
| `src/species-engine.ts:249` | Tautology | Deleted |  |
| `src/species-engine.ts:258` | Tautology | Deleted |  |
| `src/species-engine.ts:261-263` | Decision Record | Moved to new ADR | [ADR 0001](../docs/adr/0001-generator-search-rules.md) |
| `src/species-engine.ts:272` | Tautology | Deleted |  |
| `src/species-engine.ts:283-286` | Decision Record | Moved to new ADR | [ADR 0001](../docs/adr/0001-generator-search-rules.md) |
| `src/species-engine.ts:293` | Tautology | Deleted |  |
| `src/species-engine.ts:334-336` | Tautology | Deleted |  |
| `src/species-engine.ts:390` | Tautology | Deleted |  |
| `src/types-and-globals.ts:1-6` | Stale | Deleted |  |
| `src/types-and-globals.ts:9` | Tautology | Deleted |  |
| `src/types-and-globals.ts:10` | Tautology | Deleted |  |
| `src/types-and-globals.ts:11` | Tautology | Deleted |  |
| `src/types-and-globals.ts:12` | Tautology | Deleted |  |
| `src/types-and-globals.ts:13` | Tautology | Deleted |  |
| `src/types-and-globals.ts:14` | Tautology | Deleted |  |
| `src/types-and-globals.ts:15` | Tautology | Deleted |  |
| `src/types-and-globals.ts:16` | Tautology | Deleted |  |
| `src/types-and-globals.ts:17` | Tautology | Deleted |  |
| `src/types-and-globals.ts:18` | Tautology | Deleted |  |
| `src/types-and-globals.ts:19` | Tautology | Deleted |  |
| `src/types-and-globals.ts:20` | Tautology | Deleted |  |
| `src/types-and-globals.ts:21` | Tautology | Deleted |  |
| `src/types-and-globals.ts:22` | Tautology | Deleted |  |
| `src/types-and-globals.ts:23` | Tautology | Deleted |  |
| `src/types-and-globals.ts:24` | Tautology | Deleted |  |
| `src/types-and-globals.ts:25` | Tautology | Deleted |  |
| `src/types-and-globals.ts:26` | Tautology | Deleted |  |
| `src/types-and-globals.ts:30` | Tautology | Deleted |  |
| `src/types-and-globals.ts:42` | Tautology | Deleted |  |
| `src/types-and-globals.ts:47` | Tautology | Deleted |  |
| `src/types-and-globals.ts:64` | Tautology | Deleted |  |
| `src/types-and-globals.ts:81` | Tautology | Deleted |  |
| `src/types-and-globals.ts:98` | Tautology | Deleted |  |
| `src/types-and-globals.ts:115` | Tautology | Deleted |  |
| `src/types-and-globals.ts:132` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:41-43` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:60-62` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:117-119` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:228` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:229` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:246-248` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:250` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:288-290` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:293` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:294` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:295` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:296` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:317` | Tautology | Deleted |  |
| `src/validation/species-rules.ts:329-330` | Tautology | Deleted |  |
| `src/validation/species-validator.ts:172` | Tautology | Deleted |  |
| `src/validation/species-validator.ts:225` | Tautology | Deleted |  |
| `src/validation/species-validator.ts:237-239` | Tautology | Deleted |  |
| `src/validation/species-validator.ts:295` | Decision Record | Moved to new ADR | [ADR 0002](../docs/adr/0002-historical-validator-follows-fux.md) |
| `src/validation/species-validator.ts:305` | Tautology | Deleted |  |
| `src/write-phrase.ts:27` | Tautology | Deleted |  |
| `src/write-phrase.ts:89` | Tautology | Deleted |  |
| `src/write-phrase.ts:94` | Tautology | Deleted |  |
| `src/write-phrase.ts:122` | Tautology | Deleted |  |
| `src/write-phrase.ts:124` | Tautology | Deleted |  |
| `src/write-phrase.ts:136` | Tautology | Deleted |  |
| `src/write-phrase.ts:140` | Tautology | Deleted |  |
| `src/write-phrase.ts:145` | Tautology | Deleted |  |
| `src/write-phrase.ts:171` | Tautology | Deleted |  |
| `src/write-phrase.ts:179-180` | Decision Record | Deleted; already recorded | [counterpoint audit](../plans/counterpoint-audit.md#numbered-work-completed-in-order) |
| `src/write-phrase.ts:232` | Tautology | Deleted |  |
| `src/write-phrase.ts:275` | Tautology | Deleted |  |
| `src/write-phrase.ts:278` | Tautology | Deleted |  |
| `src/write-phrase.ts:279` | Tautology | Deleted |  |
| `src/write-phrase.ts:346` | Tautology | Deleted |  |
| `test/compare-outputs.sh:2-7` | Tautology | Deleted |  |
| `test/compare-outputs.sh:19` | Tautology | Deleted |  |
| `test/compare-outputs.sh:24` | Decision Record | Moved to new ADR | [ADR 0007](../docs/adr/0007-cpp-reference-matches-typescript.md) |
| `test/compare-outputs.sh:35` | Tautology | Deleted |  |
| `test/compare-outputs.sh:53` | Tautology | Deleted |  |
| `test/compare-outputs.sh:58` | Tautology | Deleted |  |
| `test/compare-outputs.sh:63-66` | Stale | Deleted |  |
| `test/compare-outputs.sh:68-70` | Stale | Deleted |  |
| `test/compare-outputs.sh:72-73` | Tautology | Deleted |  |
| `test/compare-outputs.sh:83` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:1-7` | Decision Record | Deleted; already recorded | [exercise audit](../plans/exercise-audit.md) |
| `test/exercise-audit.mjs:8-9` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:14` | Excuse | Deleted; filed an issue | [#9](https://github.com/emdashii/lilypoint/issues/9) |
| `test/exercise-audit.mjs:28` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:48` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:81` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:112` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:127` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:166` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:177` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:191` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:209` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:214` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:230` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:239` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:244` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:252` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:267` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:285` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:290` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:297` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:303` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:313` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:320` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:326-327` | Decision Record | Deleted; already recorded | [exercise audit](../plans/exercise-audit.md) |
| `test/exercise-audit.mjs:334-337` | Decision Record | Deleted; already recorded | [exercise audit](../plans/exercise-audit.md) |
| `test/exercise-audit.mjs:338` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:388` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:396` | Excuse | Deleted; filed an issue | [#9](https://github.com/emdashii/lilypoint/issues/9) |
| `test/exercise-audit.mjs:402` | Tautology | Deleted |  |
| `test/exercise-audit.mjs:408` | Decision Record | Deleted; already recorded | [exercise audit](../plans/exercise-audit.md) |
| `test/exercise-audit.mjs:414` | Tautology | Deleted |  |
| `test/practice-session.mjs:22` | Tautology | Deleted |  |
| `test/proto-generation.mjs:1-4` | Decision Record | Moved to new ADR | [ADR 0003](../docs/adr/0003-tests-use-independent-expectations.md) |
| `test/proto-score-state.mjs:11` | Decision Record | Moved to new ADR | [ADR 0004](../docs/adr/0004-saved-state-stays-readable.md) |
| `test/proto-score-state.mjs:22` | Decision Record | Moved to new ADR | [ADR 0004](../docs/adr/0004-saved-state-stays-readable.md) |
| `test/proto-score-state.mjs:32` | Excuse | Deleted; filed an issue | [#9](https://github.com/emdashii/lilypoint/issues/9) |
| `test/proto-smoke.mjs:28` | Tautology | Deleted |  |
| `test/proto-smoke.mjs:50` | Excuse | Deleted; filed an issue | [#9](https://github.com/emdashii/lilypoint/issues/9) |
| `test/site-static.mjs:55-56` | Decision Record | Deleted; already recorded | [launch readiness](../plans/launch-readiness.md) |
| `test/site-static.mjs:86` | Decision Record | Deleted; already recorded | [launch readiness](../plans/launch-readiness.md) |
| `tests/helpers/ly-parser.ts:69` | Tautology | Deleted |  |
| `tests/helpers/ly-parser.ts:78` | Tautology | Deleted |  |
| `tests/helpers/ly-parser.ts:81` | Tautology | Deleted |  |
| `tests/helpers/ly-parser.ts:90` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:11` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:13-19` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:34` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:36-42` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:59` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:61-65` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:68` | Stale | Deleted |  |
| `tests/helpers/mock-data.ts:70-74` | Stale | Deleted |  |
| `tests/helpers/mock-data.ts:77` | Excuse | Deleted; filed an issue | [#10](https://github.com/emdashii/lilypoint/issues/10) |
| `tests/helpers/mock-data.ts:79-83` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:106` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:108-111` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:114` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:116-119` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:156-157` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:176` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:179` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:183` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:192` | Tautology | Deleted |  |
| `tests/helpers/mock-data.ts:197` | Tautology | Deleted |  |
| `tests/helpers/test-utils.ts:66` | Tautology | Deleted |  |
| `tests/helpers/test-utils.ts:70` | Tautology | Deleted |  |
| `tests/helpers/test-utils.ts:78` | Tautology | Deleted |  |
| `tests/helpers/test-utils.ts:86` | Tautology | Deleted |  |
| `tests/helpers/test-utils.ts:175` | Tautology | Deleted |  |
| `tests/helpers/test-utils.ts:177-183` | Tautology | Deleted |  |
| `tests/helpers/test-utils.ts:191` | Tautology | Deleted |  |
| `tests/helpers/test-utils.ts:193-199` | Tautology | Deleted |  |
| `tests/integration/audit-roadmap.test.ts:139-140` | Decision Record | Moved to new ADR | [ADR 0003](../docs/adr/0003-tests-use-independent-expectations.md) |
| `tests/integration/species-structure.test.ts:143` | Tautology | Deleted |  |
| `tests/integration/write-phrase.test.ts:12` | Tautology | Deleted |  |
| `tests/integration/write-phrase.test.ts:41` | Tautology | Deleted |  |
| `tests/integration/write-phrase.test.ts:71` | Tautology | Deleted |  |
| `tests/integration/write-phrase.test.ts:88-89` | Tautology | Deleted |  |
| `tests/integration/write-phrase.test.ts:124` | Tautology | Deleted |  |
| `tests/setup.ts:1` | Tautology | Deleted |  |
| `tests/setup.ts:2` | Stale | Deleted |  |
| `tests/setup.ts:4` | Tautology | Deleted |  |
| `tests/setup.ts:6` | Tautology | Deleted |  |
| `tests/setup.ts:9` | Tautology | Deleted |  |
| `tests/setup.ts:12` | Tautology | Deleted |  |
| `tests/setup.ts:15` | Tautology | Deleted |  |
| `tests/setup.ts:18` | Tautology | Deleted |  |
| `tests/setup.ts:21` | Tautology | Deleted |  |
| `tests/setup.ts:24` | Tautology | Deleted |  |
| `tests/setup.ts:28` | Tautology | Deleted |  |
| `tests/setup.ts:30` | Tautology | Deleted |  |
| `tests/setup.ts:41` | Tautology | Deleted |  |
| `tests/unit/cantus-firmus.test.ts:5-6` | Decision Record | Moved to new ADR | [ADR 0003](../docs/adr/0003-tests-use-independent-expectations.md) |
| `tests/unit/cantus-firmus.test.ts:15-16` | Decision Record | Moved to new ADR | [ADR 0003](../docs/adr/0003-tests-use-independent-expectations.md) |
| `tests/unit/cantus-firmus.test.ts:25` | Tautology | Deleted |  |
| `tests/unit/cantus-firmus.test.ts:39` | Tautology | Deleted |  |
| `tests/unit/cantus-firmus.test.ts:48` | Decision Record | Deleted; already recorded | [exercise audit](../plans/exercise-audit.md) |
| `tests/unit/enharmonic-spelling.test.ts:24` | Tautology | Deleted |  |
| `tests/unit/enharmonic-spelling.test.ts:58` | Tautology | Deleted |  |
| `tests/unit/enharmonic-spelling.test.ts:60-64` | Tautology | Deleted |  |
| `tests/unit/enharmonic-spelling.test.ts:67` | Tautology | Deleted |  |
| `tests/unit/enharmonic-spelling.test.ts:69-73` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:18` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:22` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:29` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:215` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:225` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:237` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:247` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:316` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:318` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:325-326` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:338-341` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:406` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:434` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:436` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:449` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:499` | Tautology | Deleted |  |
| `tests/unit/export-to-file.test.ts:508` | Tautology | Deleted |  |
| `tests/unit/helper-functions.test.ts:7-16` | Tautology | Deleted |  |
| `tests/unit/key.test.ts:92` | Tautology | Deleted |  |
| `tests/unit/key.test.ts:96` | Tautology | Deleted |  |
| `tests/unit/key.test.ts:100` | Tautology | Deleted |  |
| `tests/unit/key.test.ts:106` | Tautology | Deleted |  |
| `tests/unit/key.test.ts:110` | Tautology | Deleted |  |
| `tests/unit/key.test.ts:114` | Tautology | Deleted |  |
| `tests/unit/key.test.ts:152` | Tautology | Deleted |  |
| `tests/unit/key.test.ts:156` | Tautology | Deleted |  |
| `tests/unit/key.test.ts:162` | Tautology | Deleted |  |
| `tests/unit/key.test.ts:213` | Tautology | Deleted |  |
| `tests/unit/key.test.ts:222` | Tautology | Deleted |  |
| `tests/unit/key.test.ts:225` | Tautology | Deleted |  |
| `tests/unit/ly-parser.test.ts:87` | Tautology | Deleted |  |
| `tests/unit/note.test.ts:32-34` | Tautology | Deleted |  |
| `tests/unit/note.test.ts:38` | Tautology | Deleted |  |
| `tests/unit/note.test.ts:42` | Tautology | Deleted |  |
| `tests/unit/note.test.ts:48` | Tautology | Deleted |  |
| `tests/unit/note.test.ts:51` | Tautology | Deleted |  |
| `tests/unit/note.test.ts:54` | Tautology | Deleted |  |
| `tests/unit/note.test.ts:57` | Tautology | Deleted |  |
| `tests/unit/note.test.ts:60` | Tautology | Deleted |  |
| `tests/unit/species-validator.test.ts:31-33` | Decision Record | Moved to new ADR | [ADR 0003](../docs/adr/0003-tests-use-independent-expectations.md) |
| `tests/unit/species-validator.test.ts:81` | Tautology | Deleted |  |
| `tests/unit/species-validator.test.ts:96` | Stale | Deleted |  |
| `tests/unit/species-validator.test.ts:103-104` | Decision Record | Moved to new ADR | [ADR 0002](../docs/adr/0002-historical-validator-follows-fux.md) |
| `tests/unit/species-validator.test.ts:109` | Tautology | Deleted |  |
| `tests/unit/species-validator.test.ts:181` | Stale | Deleted |  |
| `tests/unit/species-validator.test.ts:185` | Tautology | Deleted |  |
| `tests/unit/species-validator.test.ts:190` | Stale | Deleted |  |
| `tests/unit/species-validator.test.ts:198-199` | Stale | Deleted |  |
| `tests/unit/species-validator.test.ts:206-208` | Decision Record | Moved to new ADR | [ADR 0002](../docs/adr/0002-historical-validator-follows-fux.md) |
| `tests/unit/species-validator.test.ts:222` | Stale | Deleted |  |
| `tests/unit/species-validator.test.ts:226` | Tautology | Deleted |  |
| `tests/unit/species-validator.test.ts:231` | Tautology | Deleted |  |
