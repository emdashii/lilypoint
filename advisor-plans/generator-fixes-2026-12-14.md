# Generator fixes: research findings, 2026-12-14

Research only. No generator code changed. This is the handoff for the implementation thread.

## Bottom line

Only fourth species fails. First, second, third and fifth species wrote every phrase in every setting the UI offers (4,800 phrases each, 32 ms at worst).

Fourth species fails for one reason: **the rules leave most cantus firmi with no legal counterpoint at all**, and the generator's only answer is to draw another cantus up to 50 times. The search is not at fault in minor: it proves each cantus impossible in about 35 steps. Every interior downbeat must be a tied note ("zero breaks"), a tied dissonance has exactly one legal continuation, and so one bad spot anywhere kills the whole cantus. The chance that a cantus survives falls with its length: 28% at 8 notes, 14% at 16, 3% at 32 and about 0.1% at 64 in minor; 42%, 35%, 19% and 6% in major.

A second problem hides behind the first: in major the search is slow. It re-explores the same dead ends until a 200,000-step budget stops it, so in major 16 bars of 4/4 takes about 4 s per phrase, and 16 bars of 6/8 takes a median of 16 s, up to 31 s, and fails on the first seed 4 times in 10.

The recommended fix is the one the repo's own rule sources prescribe (its species definitions, which follow Fux, and Open Music Theory): **when no tie is possible, write a plain half note on that downbeat and resume the ties.** Search for the fewest such breaks, try a dozen cantus firmi for a line with none first, cap breaks at one per eight cantus notes, and never allow two in a row. A prototype of exactly this wrote 100 of 100 phrases in every setting tried, in 1 to 230 ms (median) and under 1 s at worst.

## 1. What was measured

### Scripts

Both are in `scripts/` and run with Bun. Neither changes generator code.

- `scripts/measure-generator.ts` calls `WritePhrase` for every species, key, mode, meter and length the UI offers (`KEYS`, `MODES`, `TIME_SIGS`, `SPECIES` in `public/proto/shared/core.js`; bars `[2,4,8,12,16]` in `writing-room.js` and `practice-room.js`). That is 5 × 12 × 2 × 4 × 5 = 2,400 settings. It reports two success rates:
  - **first seed**: one `WritePhrase` call works. This is what a `?p=` link does.
  - **Write**: the seed or one of the next five works. This is `generatePhrase()` in `public/proto/shared/studio.js` since PR #22.
- `scripts/trace-generator.ts` repeats the loop in `WritePhrase.writeProperSpeciesCounterpoint()` for one setting with the same seeded random stream, and records for each cantus whether the search solved it, proved it impossible, or ran out of budget, how far it got, and what the validator rejected.

```sh
bun scripts/measure-generator.ts --seeds 10 --out run.jsonl      # whole grid; --resume continues a stopped run
git show 4b24542:advisor-plans/generator-fixes-2026-12-14-baseline.jsonl > baseline.jsonl
bun scripts/measure-generator.ts --summary baseline.jsonl
bun scripts/trace-generator.ts --species 4 --key D --mode minor --meter 4/4 --bars 16 --seeds 20 --show 3
```

The baseline rows are in [the baseline file](https://github.com/emdashii/lilypoint/blob/4b24542/advisor-plans/generator-fixes-2026-12-14-baseline.jsonl) (one JSON line per setting, seeds 1 to 10). `--summary` prints them as tables grouped by species, mode, cantus length, meter, bars and key.

### Two facts that shape every number below

**The cantus firmus has one note per beat, not per bar.** `WritePhrase` asks for `bars × beats` cantus notes, so 16 bars of 4/4 is a 64-note cantus and 16 bars of 6/8 is 96. Meter matters only through this length: 12 bars of 2/4, 8 bars of 3/4 and 4 bars of 6/8 are the same 24-note problem.

**The key never changes the outcome.** In all 198 groups of settings (species, mode, meter, bars) measured with all 12 keys, the 12 keys had identical success counts. Generation is the same seeded search transposed, spelling included. So a table cell built from 12 keys × 10 seeds holds 10 distinct samples, not 120. For that reason the two slowest cells (fourth species, major, 12 and 16 bars of 6/8, up to 30 s per request) were run in C only, and the fourth-species table below uses a separate 60-seed run in C (`advisor-plans/generator-fixes-2026-12-14-baseline-fourth-c60.jsonl`) wherever a cell was fast enough to allow it.

### Results by species

Seeds 1 to 10 in every key. Times are per Write request, in milliseconds.

| Species | Settings | Phrases | First seed | Write | Median ms at 96 notes | Worst ms |
|---|---|---|---|---|---|---|
| 1 | 480 | 4800 | 100% | 100% | 5 | 10 |
| 2 | 480 | 4800 | 100% | 100% | 9 | 14 |
| 3 | 480 | 4800 | 100% | 100% | 21 | 32 |
| 5 | 480 | 4800 | 100% | 100% | 14 | 26 |
| 4, major | 218 | 2180 | 99.8% | 100% | 16444 | 30624 |
| 4, minor | 240 | 2400 | 61.5% | 77.5% | 861 | 1819 |

Fourth species in major has 218 settings here, not 240, because its two slowest cells were run in C only. No species produced a phrase that the validator rejected, and the cantus search never failed.

### Fourth species by mode, meter and length

Key of C. Each cell is successes out of seeds tried: 60 seeds where the generator was fast enough, 10 in the slow major cells. "First" and "Write" are as defined above. Times are for one Write request, in milliseconds, measured with Bun on the 4-core machine while other light processes ran; read them as ±50%.

| Meter | Bars | Cantus notes | Major: first | Write | ms median / worst | Minor: first | Write | ms median / worst |
|---|---|---|---|---|---|---|---|---|
| 2/4 | 2 | 4 | 60/60 | 60/60 | 0 / 7 | 60/60 | 60/60 | 1 / 8 |
| 2/4 | 4 | 8 | 60/60 | 60/60 | 1 / 7 | 60/60 | 60/60 | 1 / 11 |
| 2/4 | 8 | 16 | 60/60 | 60/60 | 1 / 15 | 60/60 | 60/60 | 2 / 26 |
| 2/4 | 12 | 24 | 60/60 | 60/60 | 2 / 22 | 58/60 | 60/60 | 8 / 62 |
| 2/4 | 16 | 32 | 10/10 | 10/10 | 72 / 562 | 40/60 | 60/60 | 26 / 214 |
| 3/4 | 2 | 6 | 60/60 | 60/60 | 0 / 2 | 60/60 | 60/60 | 0 / 2 |
| 3/4 | 4 | 12 | 60/60 | 60/60 | 1 / 17 | 60/60 | 60/60 | 2 / 13 |
| 3/4 | 8 | 24 | 60/60 | 60/60 | 2 / 34 | 58/60 | 60/60 | 8 / 67 |
| 3/4 | 12 | 36 | 60/60 | 60/60 | 47 / 3578 | 28/60 | 60/60 | 74 / 406 |
| 3/4 | 16 | 48 | 10/10 | 10/10 | 386 / 3938 | 9/60 | 38/60 | 358 / 1902 |
| 4/4 | 2 | 8 | 60/60 | 60/60 | 0 / 5 | 60/60 | 60/60 | 1 / 4 |
| 4/4 | 4 | 16 | 60/60 | 60/60 | 1 / 12 | 60/60 | 60/60 | 2 / 19 |
| 4/4 | 8 | 32 | 60/60 | 60/60 | 12 / 595 | 40/60 | 60/60 | 26 / 230 |
| 4/4 | 12 | 48 | 60/60 | 60/60 | 368 / 6102 | 9/60 | 38/60 | 386 / 1775 |
| 4/4 | 16 | 64 | 10/10 | 10/10 | 3744 / 6331 | 6/60 | 30/60 | 729 / 3063 |
| 6/8 | 2 | 12 | 60/60 | 60/60 | 2 / 27 | 60/60 | 60/60 | 2 / 13 |
| 6/8 | 4 | 24 | 60/60 | 60/60 | 2 / 24 | 58/60 | 60/60 | 8 / 71 |
| 6/8 | 8 | 48 | 60/60 | 60/60 | 413 / 6536 | 9/60 | 38/60 | 410 / 4164 |
| 6/8 | 12 | 72 | 9/10 | 10/10 | 4012 / 24245 | 0/60 | 0/60 | 1000 / 2776 |
| 6/8 | 16 | 96 | 6/10 | 10/10 | 16444 / 30624 | 0/60 | 0/60 | 1075 / 2531 |

Three things to read from this table:

1. **Minor** is reliable on the first seed only up to 16 cantus notes. The first seed starts to fail at 24 notes, fails a third to half of the time at 32 to 36, works on about one seed in eight at 48 to 64, and never worked at 72 or 96.
2. **Major** worked on every first seed up to 64 notes (the exact trace in section 2 found 1 failure in 40 at 64), but slowly: a median of 0.4 s per request at 48 notes and 3.7 s at 64. At 72 and 96 notes it takes 4 s and 16 s, fails on the first seed 1 and 4 times in 10, and the worst request took 31 s.
3. The Write page's five extra seeds hide the first-seed failures at middle lengths and cannot help where almost no cantus works.

PR #22 reported 2 of 20 for D and A minor at 12 and 16 bars of 4/4, and 0 of 20 for F♯ minor in 6/8. `bun scripts/measure-generator.ts --seeds 20 --species 4 --modes minor --keys D,A --meters 4/4 --bars 12,16` gives the same picture on the first seed: 2 of 20 at 12 bars and 0 of 20 at 16, identical in both keys.

## 2. Root causes

### Family A: most cantus firmi have no fourth-species counterpoint under the current rules

**Evidence that it is the rules and not the search.** For D minor, 16 bars of 4/4, 20 seeds, the trace shows 1,000 cantus attempts, 0 solved, 0 stopped by the budget, **1,000 proved impossible**, in a median of 38 search steps each. The search is a complete depth-first search, so "exhausted without reaching the budget" is a proof that no counterpoint exists under the rules it enforces. The validator rejected nothing in any run (0 "solved but invalid" across all traces), and the cantus search never failed.

Share of cantus firmi that have any legal fourth-species counterpoint, current rules, 40 seeds each (exact: computed with a dead-end cache, so no attempt hit the budget):

| Cantus notes | Example setting | Major | Minor |
|---|---|---|---|
| 4 | 2 bars of 2/4 | 100% | 100% |
| 8 | 2 bars of 4/4 | 42% | 28% |
| 16 | 4 bars of 4/4 | 35% | 14% |
| 24 | 4 bars of 6/8 | 31% | 6% |
| 32 | 8 bars of 4/4 | 19% | 2.8% |
| 48 | 12 bars of 4/4 | 8.5% | 0.7% |
| 64 | 16 bars of 4/4 | 5.8% | 0 of 2,000 |
| 96 | 16 bars of 6/8 | 2.3% | 0 of 2,000 |

At 64 notes in minor the true rate is not zero: the 60-seed baseline run wrote 6 phrases from about 3,000 cantus attempts, roughly 1 in 500.

With 50 cantus attempts per call, a 6% chance usually gets through (major, 64 notes: 39 of 40 seeds) and a 0.7% chance usually does not (minor, 48 notes: 12 of 40). That is the whole shape of the failure table.

**Why a cantus becomes impossible.** `syncopatedSlots()` in `src/species-engine.ts` marks every interior downbeat `mustTieFromPrev`. The counterpoint is then fully described by its weak-beat notes, and each one is constrained from both sides:

- it must be consonant with its own cantus note, and
- held over the barline, it must either be consonant with the next cantus note (then the next weak beat is free), or be a dissonance that resolves down by step to a consonance (then the next weak beat is **forced**).

A forced note can itself be unable to continue, and nothing upstream can be changed without breaking another forced step. The commonest dead ends:

- **Cantus steps up, counterpoint a third above.** The held third becomes a second, which would have to resolve down to a unison. Interior unisons are not allowed.
- **Minor only: anything over degree 2.** Natural minor has no perfect fifth above degree 2 (it would need the raised sixth). The held sixth degree over degree 2 is a diminished fifth, and its resolution is a fourth, which is dissonant. In major the same spot is a perfect fifth and the line goes on freely. This is why minor is so much worse.

**Minimal reproduction.** Any minor cantus that begins 1 2 1 2 (D E D E in D minor) is impossible, whatever follows:

```text
cantus:        D        E             D             E
counterpoint:  A or D'  (tied) → G or C   (tied) → F or B♭   (tied) → ?
               start    4–3 or 7–6        4–3 or 7–6         F over E = minor 2nd → would resolve to a unison
                                                              B♭ over E = dim. 5th → resolves to A over E, a 4th
```

The opening allows A or D' (a fifth or octave; a unison would cross when the cantus rises). Each is a dissonance over E with one resolution, each resolution is a dissonance over D with one resolution, and both of those are dead over the second E. In the 16-bar D minor trace, 283 of 1,000 attempts died at exactly this note (cantus index 3). The most frequent blocking contexts, as cantus degrees with the blocked note in brackets:

```text
191  weak   2 1 [2] 3        87  weak   3 1 [2] 3        40  weak   3 2 [3] 1
182  weak   2 1 [2] 1        83  weak   3 1 [2] 1        33  weak   3 2 [3] 2
 60  weak   2 1 [2] 4        24  weak   3 1 [2] 4        26  weak   1 3 [4] 3
```

Six of the nine are a step up from the tonic to degree 2, and all nine are a step up into the blocked note.

**The cantus makes it worse.** `CantusFirmus.generate()` only uses pitches from the tonic up to just below a single peak, and in minor the peak is degree 4 or 5 because degree 6 forms a tritone with degree 2. A 64-note minor cantus therefore has a median of **4 distinct pitches within a fourth**, and 30% of its notes are degree 2. A line such as `1 3 1 2 1 2 3 2 1 2 1 3 2 3 2 3 1 2 3 1 …` is a long run of the exact steps that kill the suspension chain. The cantus search itself never failed (0 of 200 seeds at each of six lengths) and takes a median of 1.7 ms at 96 notes.

**The cadence is a smaller part of it.** The final suspension must be the tonic held as a minor seventh over degree 2, so the weak beat before it must be the upper tonic and must be consonant with the third-from-last cantus note. With zero breaks the forced chain often cannot arrive there: in D minor at 4 bars of 4/4, 35 of 281 impossible attempts died in the cadence bar. With breaks allowed and no cap, the prototype found no impossible cantus at all (60 seeds in each of 16 settings).

### Family B: the search is slow in major (a search problem)

For D major, 16 bars of 4/4, 10 seeds: 172 cantus attempts, 10 solved, 148 proved impossible, **14 stopped by the 200,000-step budget**. Proving a cantus impossible took a median of 329 steps but up to 141,228. The search has no memory: when a dead end lies far downstream of a free choice, it re-explores the same tail once for every combination of earlier choices.

A dead-end cache (remember each search state that has been proved to have no completion) removes this without changing a single rule or result: the same setting then takes at most 594 steps to prove a cantus impossible, with no budget stops, and phrase time drops from about 4 s to about 37 ms. The cache does not change which cantus firmi are solvable: on the first cantus of 300 seeds, the cached and uncached searches solved the same number in each of four settings (106, 63, 52 and 76 of 300). In minor the cache is not needed today only because dead ends come so early.

### What is not a cause

- **Step or retry limits in minor.** No minor attempt reached the node budget. Raising `nodeBudget` does nothing, and raising the 50 attempts or the Write page's six seeds cannot help enough: at 64 notes about 1 cantus in 500 is solvable, and at 96 none was found.
- **Generator and validator disagreeing.** 0 phrases were solved and then rejected, in any species.
- **A plain bug.** None found in the fourth-species path. Two inefficiencies are listed under fix 4.
- **Raised sixth and seventh, the leading tone, the cadential suspension as such.** The minor cadence (upper tonic held over degree 2, resolving to the raised leading tone) is always reachable when the line can get to the upper tonic. The minor-specific damage comes from natural minor having no fifth above degree 2 in the middle of the phrase, not from the cadence.
- **Fifth species.** It uses the same engine with optional ties and never failed.

## 3. Which rules are real and which are artifacts

| Rule in the code | Where | Verdict |
|---|---|---|
| Weak beat consonant; tied dissonance prepared by a consonance and resolved down by step | `candidatesFor()` | Genuine (Fux; Open Music Theory, fourth species). Keep. |
| Cadence: upper tonic held as a 7th over degree 2, resolving to the leading tone, raised in minor | `mustSuspend`, the `intervalMod !== 10` test, the minor pitch added at the second-last slot | Genuine. Keep. |
| No two fifths or two octaves on consecutive weak beats | the `afterbeatPerfects` test in the engine and `checkStudentRules()` | Genuine (Open Music Theory names it). Keep. |
| No parallel or direct perfect intervals; leaps limited to consonant intervals up to an octave; no augmented or diminished steps | engine and validators | Genuine. Keep. |
| Opening half rest; first note a unison, fifth or octave | `syncopatedSlots()`, `candidatesFor()` | Genuine. Keep. |
| **Every interior downbeat tied, zero breaks** | `mustTieFromPrev` in `syncopatedSlots()`; `checkSyncopation()` in `src/validation/species-validator.ts`; `test/exercise-audit.mjs` line 238 | **Policy, stricter than the sources.** `src/counterpoint-species-definitions.md` says "When a ligature (tied note) is not possible, you can write a couple of half notes to get out of the situation". Open Music Theory says "If neither a dissonant suspension or consonant tied figure is possible, it is permissible to *break species*", "resume fourth-species ties as soon as possible", and "Try not to break species more than once per exercise". `plans/counterpoint-profiles.md` calls zero breaks the "initial profile". It was adopted in the October audit (item 2 of `plans/counterpoint-audit.md`) because optional ties had let second-species lines pass as fourth species. The fix must keep that protection. |
| No interior unison on any beat | `interval === 0 && !isFirst && !isFinal` in `candidatesFor()` | Artifact for weak beats. The validators only forbid strong-beat unisons, and not at all in fourth species. `src/counterpoint-species-definitions.md` allows it from second species on ("Unison, while still avoided, may occur on the unaccented part of the bar"). Small effect (fix 5). |
| Voices never cross; at most a tenth apart | engine, student profile | Student policy, stricter than Fux, documented in ADR 0001 and the profile. Keep. |
| A leap larger than a third must be followed by a contrary step | engine, `checkStudentRules()` | Student policy, on the strict side of pedagogy. Keep. |
| Natural minor only, except the final leading tone | scale passed to the engine | Reasonable policy. The raised sixth belongs to an ascending 6–7–8 line, which this cadence (8–7–8) never has. Do not add it to buy solvability. |
| Cantus stays between the tonic and a sixth above, peak once, minor peak never degree 6 | `CantusFirmus.generate()` (ADR 0001) | **Artifact of the search design**, and the main reason long cantus firmi are so hard. A real cantus is 8 to 16 notes; a 64-note line confined to four pitches is not one. See fix 6. |
| 200,000-step budget, 50 cantus attempts, six seeds in Write | `SpeciesEngine.search()`, `WritePhrase`, `studio.js` | Code artifacts. Harmless once the search is fast; keep as safety nets. |
| A weak-beat dissonance picks its exit direction by a 70/30 coin when placed | `candidatesFor()` (ADR 0001) | Code artifact, used by third and fifth species only. Not a cause of failure. It matters for fix 2: see the warning there. |

## 4. Fixes, ranked

### Fix 1 (do this): fourth species breaks a tie only where none is possible

**Effect on success:** 0–100% → 100% on the first seed in every setting tried. **Speed:** see the prototype table. **Musical risk:** moderate and bounded; it is the textbook remedy, but it is a change of policy and must be enforced by the validators, not only by the search.

**Policy to adopt (student profile, fourth species).**

1. The opening half rest and the cadential dissonant suspension stay mandatory. The cadence bar is never broken.
2. An interior downbeat is either tied from the previous weak beat (as now) or **broken**: a newly attacked note on a different pitch that is consonant with the cantus, not a unison, and subject to every rule that applies to a note that moves across a cantus change (no parallel or direct perfects, legal melodic interval, leap recovery). The engine already applies all of these to an untied strong-beat note; fifth species relies on it. An untied downbeat that repeats the held pitch is not a break; it is a missing tie and stays a `syncopation` violation.
3. At most `max(1, floor(cantusNotes / 8))` broken downbeats per phrase. This is Open Music Theory's "once per exercise" scaled to an exercise of about eight notes.
4. Never two broken downbeats in a row ("resume ties as soon as possible"). In the prototype this rule cost nothing: at 16 and 64 cantus notes, in both modes, the minimum number of breaks had the same distribution with and without it.
5. The generator uses the fewest breaks the cantus allows, and prefers a cantus that needs none (below). "Fewest" is counted over the whole phrase: a break can sit a bar or two before the spot that forced it.

**Search.**

- `syncopatedSlots()`: keep `mayTieFromPrev` on every interior downbeat; set `mustTieFromPrev` only on the cadence slot. Add a way for the engine to know the phrase is fourth species (the `slots.some(s => s.mustTieFromPrev)` test on line 209 is a hack that happens to survive this change; an explicit option is cleaner).
- `SpeciesEngine`: add an option such as `maxBrokenTies`. In `search()`, count untied interior downbeats along the path and prune when the count exceeds the cap. Order candidates at a tie-capable slot as tie first, then the untied ones.
- Find the minimum: run the search with cap 0, then 1, and so on up to the policy cap, keeping the dead-end cache (fix 2) between runs. A state proved dead with `r` breaks left is dead for every smaller `r`, so store per state the largest `r` known dead. The first cap that succeeds is the minimum.
- `WritePhrase.writeProperSpeciesCounterpoint()` for species 4: for the first 12 cantus firmi, require cap 0 (a fully tied line). If none works, continue with new cantus firmi using the policy cap. Keep the 50-attempt bound. This "strict first" order is what keeps short phrases as strict as they are today.
- Keep generation a pure function of the seed. Every random draw must still come from the request's `RandomSource`, in a fixed order, so a `?p=` link opens the same phrase every time. Repeating the search with a higher cap is fine; reading a clock or `Math.random` is not.
- Leave the Write page's six-seed retry and `linkedPhrase()`'s fallbacks in place as safety nets. After this fix they should never fire for a setting the UI offers.

**Validators and tests that encode the old policy.** All of these must change together:

- `checkSyncopation()` in `src/validation/species-validator.ts`: replace "every interior downbeat held" with rules 1 to 4. A line with more than the cap, two breaks in a row, or a broken cadence must still fail with `syncopation`. This is what stops a second-species line passing as fourth species (the October finding).
- `test/exercise-audit.mjs` (the independent checker; lines 184 and 238, cases at 330–331): same policy, written separately. The case at line 331 drops one tie and re-attacks the same pitch, so it still fails under rule 2. Add cases for a real break within the cap (passes), over the cap, and two in a row.
- `tests/integration/audit-roadmap.test.ts` line 38 ("requires … every tie") removes a tie flag and leaves the repeated pitch, so it also still fails under rule 2. Rename it and add the same new cases.
- `plans/mutation-audit/mutations.mjs` entries `R3` and `W1+R3` patch the literal `mayTieFromPrev: true, mustTieFromPrev: true,`.
- `test/proto-generation.mjs` lines 44–45 assert that the link `Fs.minor.4.16.6-8.1.200` falls back to 4 bars. After the fix it opens as asked. Keep the fallback covered with the existing `failNext` stub.
- Documents: `plans/counterpoint-profiles.md` (the fourth-species bullet and the last line), `docs/adr/0001-generator-search-rules.md` (the sentence "Fourth species requires its interior ties, so the tied note is the only candidate there"), and a dated note in `plans/counterpoint-audit.md` item 2.

**Prototype results.** [The prototype patch](https://github.com/emdashii/lilypoint/blob/4b24542/advisor-plans/generator-fixes-2026-12-14-prototype.patch) applies to this commit with `git apply`. It is a measurement aid behind environment variables, not the implementation: it reads `process.env` in the engine, and its cache key omits "previous downbeat was broken", which can only make it miss solutions, never accept a wrong one. With the patch applied:

```sh
LAB_BREAKS=1 LAB_MINBREAKS=1 LAB_NOCONSEC=1 LAB_STRICTFIRST=12 LAB_SPELLCACHE=1 \
  bun scripts/trace-generator.ts --species 4 --key D --mode minor --meter 4/4 --bars 16 --seeds 100 --example
```

100 seeds per row, D major and D minor, strict-first with 12 cantus firmi, cap of one break per eight cantus notes, no two in a row. Every phrase passed the student validator with only the "every interior downbeat held" line relaxed.

| Cantus notes | Setting | Major: written | fully tied | most breaks | ms median / max | Minor: written | fully tied | most breaks | ms median / max |
|---|---|---|---|---|---|---|---|---|---|
| 6 | 2 bars of 3/4 | 100/100 | 100 | 0 | 0.9 / 10 | 100/100 | 99 | 1 | 0.8 / 13 |
| 8 | 2 bars of 4/4 | 100/100 | 100 | 0 | 1.5 / 15 | 100/100 | 100 | 0 | 1.8 / 16 |
| 16 | 4 bars of 4/4 | 100/100 | 98 | 1 | 2.9 / 23 | 100/100 | 91 | 2 | 2.9 / 48 |
| 24 | 4 bars of 6/8 | 100/100 | 99 | 1 | 3.5 / 43 | 100/100 | 55 | 3 | 6.7 / 53 |
| 32 | 8 bars of 4/4 | 100/100 | 94 | 3 | 6.8 / 48 | 100/100 | 25 | 4 | 14.8 / 78 |
| 48 | 12 bars of 4/4 | 100/100 | 74 | 4 | 13.3 / 79 | 100/100 | 11 | 6 | 37.9 / 109 |
| 64 | 16 bars of 4/4 | 100/100 | 69 | 4 | 22.3 / 248 | 100/100 | 2 | 8 | 82.6 / 381 |
| 96 | 16 bars of 6/8 | 100/100 | 19 | 9 | 105 / 254 | 100/100 | 0 | 12 | 226 / 923 |

No phrase needed more than 16 of the 50 cantus attempts. Broken downbeats were at most 14% of interior downbeats (25% in the single 6-note phrase that needed one), and never adjacent.

The start of a written example (D minor, 16 bars of 4/4, seed 1), as scale degrees, one cantus note per column. `~` ties a note to the next downbeat, `'` is the upper octave, `r` the opening rest. The column marked `*` has a broken downbeat (the next one is two columns past the end of this excerpt); every other downbeat is held:

```text
cantus:  1      2      1      3      2      3      1      2      3      1      2      1      3      1      2      3      2      1
upper:   r 1'~  1' 7~  7 6    5 1'~  1' 7~  7 5~   5 1'~  1' 7~  7 5~   5 1'~  1' 7~  7 6~   6 5~   5 1'~  1' 7~  7 5~   5 4~   4 3
                              *
```

The phrase ends `… 7~ | 7 1'~ | 1' #7 | 1'`: the upper tonic held over degree 2, the raised leading tone, the tonic.

**Alternatives measured and not recommended.**

- *Break at the first place the search gets stuck* (tie first, no minimising): 100% success in 13 ms, but 32% of downbeats broken in minor and 19% in major at 64 notes. Too many to call fourth species.
- *Minimum breaks on the first cantus, no strict-first phase:* 100% success, but short phrases that are fully tied today would often get a break (75% of 8-note phrases need one on their first cantus).
- *No cap:* the minimum reaches 21% of downbeats at 64 notes in minor and 36% on a 16-note phrase.

### Fix 2 (do this, with fix 1): cache dead ends in the search

**Effect:** none on which phrases exist; removes every budget stop seen. **Speed:** major, 64 notes: about 4 s → about 40 ms under today's rules. **Musical risk:** none if the cache key is complete.

In `SpeciesEngine.search()`, before expanding a node, look up a key built from everything `candidatesFor()` reads, and return `false` if that state is already known dead; after the candidate loop fails, record it (but not when the node budget cut the loop short). `candidatesFor()` reads exactly:

- `index`;
- the previous note's pitch;
- the obligation (`kind`, `dir`, `consonant`);
- the leap between the last two attacked notes, only as "more than a third up", "more than a third down" or neither (lines 201–205);
- for fourth species, the previous weak-beat pitch (the after-beat rule on lines 209–212), which is `assignment[index - 2]`;
- with fix 1: breaks used so far, and whether the previous downbeat was broken.

**Warning.** The cache is exact only where the set of candidates and their obligations is a function of that state. In third and fifth species the exit direction of a weak-beat dissonance is drawn at random (line 233), so a state that failed once may succeed with another draw. Either enable the cache only for `weakDissonance` `'none'` and `'passing'` (species 1, 2 and 4), which is all this work needs, or first make the passing-or-neighbour choice two candidates instead of a coin flip. Third and fifth species never failed, so the first option is enough and leaves their output unchanged.

### Fix 3 (optional refinement of fix 1): one backward pass instead of repeated deepening

The deepening search in fix 1 re-runs up to nine times at 96 notes; that is where the 226 ms median comes from. A cost-to-go table (for each state, the fewest breaks needed to finish, filled by memoised recursion over all candidates) followed by one forward walk that picks at random among candidates achieving the minimum would give the same result in one pass with no backtracking. This is "plan from the cadence backwards". Do it only if the time targets in section 5 are missed; the deepening version already meets them in the prototype.

### Fix 4 (cheap, do with fix 2): remove per-candidate scans of the whole line

`consider()` in `candidatesFor()` runs `assignment.filter(...)` (line 201), `slots.some(...)` (line 209) and `spellPitch()` (which builds and sorts up to 35 spellings) once for **every candidate pitch**. The first two grow with phrase length, so search time grows with the square of it. Compute the attack list once per `candidatesFor()` call or carry the last leap in the search state, compute the species flag once in the constructor, and cache `spellPitch(pitch, key, preferredLetter)`. In the prototype the spelling cache alone cut long-phrase times by about a quarter. No musical effect. Third species at 96 notes (381 slots, 20 ms today) gains too.

### Fix 5 (optional, small): allow a unison on a weak beat in fourth species

Change the `interval === 0` test to allow a freely approached weak-beat unison (not as the resolution of a suspension, which would be the forbidden 2–1). Prototype: minimum breaks on a 16-note minor phrase fell from a median of 2 to 1; under today's rules the share of solvable 16-note minor cantus firmi rose from 13% to 18.5%. The validators already allow it. Low value next to fix 1; take it only if the share of fully tied phrases should go up.

### Fix 6 (separate piece of work, not for this change): a wider cantus firmus

Letting the cantus go below the tonic halved the breaks needed in minor at 16 notes (median 2 → 1, worst 5 → 2). But the naive change (add the degrees from 5 below the tonic to the pool in `generate()`) made the cantus search itself fail for 68 of 200 seeds at 64 notes and take up to 2 s, because `outlinesTritone()` compares **every** pair of turning points in the line rather than adjacent ones, and the search only discovers that late. A wider cantus needs that rule narrowed to adjacent turning points and the search reworked, and it changes the cantus for every species. It would improve the music of long phrases more than anything else here (four pitches over 64 notes is the weakest thing the generator writes), so it deserves its own task and its own review.

### Do not do

- Raise `nodeBudget`, the 50 attempts, or the number of seeds Write tries. Measured: no effect in minor, and it makes major slower.
- Add the raised sixth in minor, allow voice crossing, widen spacing past a tenth, allow a dissonant weak beat, or accept a consonant note in place of the cadential suspension. Each buys solvability by writing worse counterpoint.
- Make ties merely "preferred" with weights. That is the pre-October behaviour the audit removed.

### Not covered by any fix here

The student profile does not limit runs of the same suspension. Open Music Theory asks for no more than three 7–6 or 4–3 in a row and never two 9–8 in a row; nothing in the generator or the validators enforces either, and I did not count how often generated lines exceed them. This is unchanged by the fixes above. Adding those limits would remove more solutions and should wait until fix 1 is in, because it needs the same minimum-break search to stay solvable.

## 5. Done means

### Success

`bun scripts/measure-generator.ts --seeds 10` over the whole grid (24,000 phrases) and `bun scripts/measure-generator.ts --seeds 100 --keys C` (20,000 phrases; the key does not matter):

- **first-seed success 100% in every setting**, with 0 in the `cantus`, `unsolv`, `invalid` and `error` columns. The prototype met this in every cell it ran, using at most 16 of 50 cantus attempts, so there is no reason to accept less.

### Time

Per phrase, Bun, this machine, from the same runs:

| Setting | Median | Worst |
|---|---|---|
| Species 1, 2, 3, 5, every setting | ≤ 25 ms (today: ≤ 21 ms) | ≤ 60 ms (today: ≤ 32 ms) |
| Fourth species, up to 32 cantus notes | ≤ 20 ms | ≤ 150 ms |
| Fourth species, 36 to 64 cantus notes | ≤ 100 ms | ≤ 500 ms |
| Fourth species, 72 and 96 cantus notes (12 and 16 bars of 6/8) | ≤ 250 ms | ≤ 1.5 s |

`writeMax` in the script output is the worst single Write request and is the number to check.

### Musical correctness

- Every generated phrase passes the student validator, and `test/exercise-audit.mjs` (the independent checker) reports no profile-tier violation, with both updated to the policy in fix 1.
- Fourth species, from `scripts/trace-generator.ts`: broken downbeats never exceed `max(1, floor(cantusNotes / 8))`, longest run 1, cadence never broken; at least 90% of phrases with 16 or fewer cantus notes are fully tied (prototype: 91–100%).
- Species 1, 2, 3 and 5 write the same notes as before for the same seed. Check by fingerprinting (pitches, durations, ties) a few hundred phrases on `main` and on the branch. Elliott has said changed music is acceptable, so this is a guard on the size of the change, not a requirement; if fix 4's refactor changes the random draw order, say so.

### Tests to add or change

1. `tests/e2e/generated-species.test.ts`: fourth species in D and A minor at 12 and 16 bars of 4/4, F♯ minor at 8, 12 and 16 bars of 6/8, and C major at 16 bars of 6/8, several seeds each; each phrase valid under the student validator. These are the settings that fail or crawl today.
2. Engine test on the minimal reproduction: a minor cantus beginning 1 2 1 2 has no solution with cap 0 and a solution with exactly one broken downbeat with cap 1.
3. Validator tests (student profile): one break within the cap passes; cap + 1 breaks fail; two adjacent breaks fail; a broken cadence fails; a line with no ties at all fails. The same cases in `test/exercise-audit.mjs`.
4. `test/proto-generation.mjs`: `Fs.minor.4.16.6-8.1.200` opens as 16 bars of 6/8 with no notice; the fallback path stays covered by the `failNext` stub.
5. A time guard: generate the worst cell (fourth species, minor, 16 bars of 6/8) for a handful of seeds and fail above a loose bound such as 5 s per phrase, so a return of the exponential search is caught without a flaky threshold.
6. Dead-end cache: for species 4 with cap 0, the set of solvable cantus firmi over a few hundred seeds is identical with the cache on and off (it must change speed only).
7. `bun run test:all` passes.

## 6. Reproducing the evidence

```sh
# Failure table and timings (section 1)
git show 4b24542:advisor-plans/generator-fixes-2026-12-14-baseline.jsonl > baseline.jsonl
bun scripts/measure-generator.ts --summary baseline.jsonl

# Family A: every attempt proved impossible, and where the search dies (section 2)
bun scripts/trace-generator.ts --species 4 --key D --mode minor --meter 4/4 --bars 16 --seeds 20 --show 3

# Family B: budget stops in major
bun scripts/trace-generator.ts --species 4 --key D --mode major --meter 4/4 --bars 16 --seeds 10

# Prototype (sections 2 and 4): apply the patch, run, then reverse it. Never commit it.
git show 4b24542:advisor-plans/generator-fixes-2026-12-14-prototype.patch > prototype.patch
git apply prototype.patch
LAB_MEMO=1 bun scripts/trace-generator.ts --species 4 --key D --mode major --meter 4/4 --bars 16 --seeds 40   # exact solvability, today's rules
LAB_BREAKS=1 LAB_MINBREAKS=1 LAB_NOCONSEC=1 LAB_STRICTFIRST=12 LAB_SPELLCACHE=1 \
  bun scripts/trace-generator.ts --species 4 --key D --mode minor --meter 6/8 --bars 16 --seeds 100         # recommended policy
git apply -R prototype.patch
```

Prototype switches: `LAB_BREAKS` (interior ties optional, tie tried first), `LAB_MINBREAKS` (deepen on the break cap, with the dead-end cache), `LAB_MEMO` (cache only), `LAB_NOCONSEC` (no two breaks in a row), `LAB_CAP=8` (cap of one break per eight cantus notes without the strict-first phase), `LAB_STRICTFIRST=12` (first 12 cantus firmi must be fully tied, then the cap applies), `LAB_SPELLCACHE` (cache spellings), `LAB_WEAKUNISON` (fix 5).

## Limits of this research

- Each grid cell is 10 distinct seeds, because the key does not matter. A 10-seed cell cannot tell 80% from 100%; the 60-seed fourth-species cells are good to about ±12 points. The pattern across cells is not in doubt.
- Timings were taken with Bun on a shared 4-core machine, not in a browser on a phone. The Write page runs the generator on the main thread, so the browser numbers will be somewhat higher.
- The prototype numbers come from D major and D minor. Because the key does not matter, they stand for all keys, but only the settings in the prototype table were run.
- Nobody has listened to the prototype's output. The example above reads as correct fourth species, but the long lines are repetitive because the cantus is (fix 6).
- Open Music Theory was quoted from the pages `plans/counterpoint-profiles.md` already cites. Fux's wording is taken from the repo's `src/counterpoint-species-definitions.md`, not checked against *Gradus*.
