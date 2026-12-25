# Generator fixes: results, 2026-12-15

Measured on branch `fix/generator` against the targets in [the research](generator-fixes-2026-12-14.md#5-done-means). Every setting the UI offers now writes a phrase on the first seed: 24,000 phrases across the whole grid and 20,000 in C, with no failures of any kind. All the time targets are met except two single noisy samples, explained below.

## Whole grid, before and after

`bun scripts/measure-generator.ts --seeds 10` (every key, mode, meter and length; 10 seeds each). Before is [the research baseline](https://github.com/emdashii/lilypoint/blob/4b24542/advisor-plans/generator-fixes-2026-12-14-baseline.jsonl) on `main`; after is [this run](https://github.com/emdashii/lilypoint/blob/4b24542/advisor-plans/generator-fixes-2026-12-15-after.jsonl).

| Species | Mode | First seed, before | First seed, after | Write, before | Write, after | Worst request, before | Worst request, after |
|---|---|---|---|---|---|---|---|
| 1 | both | 100% | 100% | 100% | 100% | 10 ms | 9 ms |
| 2 | both | 100% | 100% | 100% | 100% | 14 ms | 8 ms |
| 3 | both | 100% | 100% | 100% | 100% | 32 ms | 82 ms* |
| 4 | major | 99.8% | **100%** | 100% | 100% | 30,624 ms | **394 ms** |
| 4 | minor | 61.5% | **100%** | 77.5% | **100%** | 1,819 ms | **652 ms** |
| 5 | both | 100% | 100% | 100% | 100% | 26 ms | 11 ms |

Before, fourth species in major covered 218 settings, because the research ran its two slowest cells in C only. After covers all 240.

\* Species 1, 2, 3 and 5 write the same notes as `main` for the same seed: `scripts/fingerprint-generator.ts` matched on all 1,800 phrases it writes, spellings included. The single 82 ms third-species request (B♭ minor, 12 bars of 6/8) is machine noise: the same cell took 10 ms at its worst over 100 seeds in C. On this machine, `main` itself took up to 92 ms in that species. Other agents shared the machine during every run.

## Fourth species by setting

Key of C. Each cell is first-seed successes out of seeds, then the median successful request and the worst Write request in ms. Columns:

- **main**: [research baseline](https://github.com/emdashii/lilypoint/blob/4b24542/advisor-plans/generator-fixes-2026-12-14-baseline-fourth-c60.jsonl), 60 seeds. The slow major cells have 10 seeds from the whole-grid baseline.
- **Fix 2**: the dead-end cache and fix 4, commit `f4bd932`, 60 seeds.
- **Fix 1**: broken ties, commit `c28f5b0`, 60 seeds. Species 4 output there equals `49cfa88`.
- **Final**: commit `46f7b03` with the outline rule, 100 seeds.

Medians count successful requests only, so the minor "main" medians are lower than the research's table, which counted failures too.

| Mode | Meter | Bars | Cantus notes | main | Fix 2 | Fix 1 | Final |
|---|---|---|---|---|---|---|---|
| major | 2/4 | 2 | 4 | 60/60 · 0.5 / 7 | 60/60 · 0.5 / 11 | 60/60 · 0.5 / 10 | 100/100 · 0.2 / 2 |
| major | 2/4 | 4 | 8 | 60/60 · 1.2 / 7 | 60/60 · 1.4 / 7 | 60/60 · 1.4 / 6 | 100/100 · 0.9 / 3 |
| major | 2/4 | 8 | 16 | 60/60 · 1.3 / 15 | 60/60 · 1.0 / 7 | 60/60 · 1.5 / 13 | 100/100 · 1.0 / 11 |
| major | 2/4 | 12 | 24 | 60/60 · 1.6 / 22 | 60/60 · 1.3 / 5 | 60/60 · 1.5 / 11 | 100/100 · 1.8 / 13 |
| major | 2/4 | 16 | 32 | 10/10 · 72 / 562 | 60/60 · 2.7 / 14 | 60/60 · 2.6 / 13 | 100/100 · 3.7 / 18 |
| major | 3/4 | 2 | 6 | 60/60 · 0.2 / 2 | 60/60 · 0.3 / 1 | 60/60 · 0.2 / 1 | 100/100 · 0.3 / 2 |
| major | 3/4 | 4 | 12 | 60/60 · 1.3 / 17 | 60/60 · 0.5 / 32 | 60/60 · 0.7 / 20 | 100/100 · 0.9 / 26 |
| major | 3/4 | 8 | 24 | 60/60 · 1.9 / 34 | 60/60 · 1.1 / 4 | 60/60 · 1.3 / 7 | 100/100 · 1.7 / 11 |
| major | 3/4 | 12 | 36 | 60/60 · 47 / 3578 | 60/60 · 2.7 / 9 | 60/60 · 3.1 / 14 | 100/100 · 3.7 / 22 |
| major | 3/4 | 16 | 48 | 10/10 · 386 / 3938 | 60/60 · 6.7 / 35 | 60/60 · 7.7 / 37 | 100/100 · 9.3 / 102 |
| major | 4/4 | 2 | 8 | 60/60 · 0.5 / 5 | 60/60 · 0.7 / 3 | 60/60 · 0.6 / 3 | 100/100 · 0.7 / 3 |
| major | 4/4 | 4 | 16 | 60/60 · 1.1 / 12 | 60/60 · 0.7 / 3 | 60/60 · 0.7 / 7 | 100/100 · 0.8 / 7 |
| major | 4/4 | 8 | 32 | 60/60 · 12 / 595 | 60/60 · 1.7 / 12 | 60/60 · 2.9 / 15 | 100/100 · 3.3 / 17 |
| major | 4/4 | 12 | 48 | 60/60 · 368 / 6102 | 60/60 · 7.1 / 41 | 60/60 · 8.2 / 64 | 100/100 · 8.7 / 98 |
| major | 4/4 | 16 | 64 | 10/10 · 3744 / 6331 | 58/60 · 9.3 / 59 | 60/60 · 12 / 134 | 100/100 · 13 / 165 |
| major | 6/8 | 2 | 12 | 60/60 · 1.8 / 27 | 60/60 · 0.5 / 27 | 60/60 · 0.6 / 19 | 100/100 · 0.8 / 28 |
| major | 6/8 | 4 | 24 | 60/60 · 1.8 / 24 | 60/60 · 1.0 / 4 | 60/60 · 1.5 / 9 | 100/100 · 1.6 / 10 |
| major | 6/8 | 8 | 48 | 60/60 · 413 / 6536 | 60/60 · 7.1 / 29 | 60/60 · 7.5 / 34 | 100/100 · 9.5 / 98 |
| major | 6/8 | 12 | 72 | 9/10 · 3778 / 24245 | 53/60 · 15 / 99 | 60/60 · 24 / 186 | 100/100 · 22 / 230 |
| major | 6/8 | 16 | 96 | 6/10 · 5287 / 30624 | 41/60 · 38 / 282 | 60/60 · 55 / 574 | 100/100 · 76 / 416 |
| minor | 2/4 | 2 | 4 | 60/60 · 0.6 / 8 | 60/60 · 0.2 / 2 | 60/60 · 0.2 / 1 | 100/100 · 0.1 / 1 |
| minor | 2/4 | 4 | 8 | 60/60 · 0.9 / 11 | 60/60 · 0.7 / 4 | 60/60 · 0.7 / 4 | 100/100 · 0.6 / 2 |
| minor | 2/4 | 8 | 16 | 60/60 · 1.8 / 26 | 60/60 · 1.3 / 11 | 60/60 · 2.0 / 15 | 100/100 · 1.4 / 13 |
| minor | 2/4 | 12 | 24 | 58/60 · 6.9 / 62 | 59/60 · 3.4 / 19 | 60/60 · 4.1 / 41 | 100/100 · 4.4 / 35 |
| minor | 2/4 | 16 | 32 | 40/60 · 12 / 214 | 45/60 · 6.4 / 67 | 60/60 · 14 / 78 | 100/100 · 12 / 88 |
| minor | 3/4 | 2 | 6 | 60/60 · 0.3 / 2 | 60/60 · 0.3 / 1 | 60/60 · 0.2 / 1 | 100/100 · 0.3 / 2 |
| minor | 3/4 | 4 | 12 | 60/60 · 1.6 / 13 | 60/60 · 0.9 / 14 | 60/60 · 1.0 / 9 | 100/100 · 0.9 / 12 |
| minor | 3/4 | 8 | 24 | 58/60 · 7.5 / 67 | 59/60 · 2.8 / 13 | 60/60 · 3.7 / 39 | 100/100 · 4.4 / 34 |
| minor | 3/4 | 12 | 36 | 28/60 · 17 / 406 | 28/60 · 4.5 / 94 | 60/60 · 16 / 96 | 100/100 · 17 / 64 |
| minor | 3/4 | 16 | 48 | 9/60 · 24 / 1902 | 18/60 · 13 / 122 | 60/60 · 34 / 124 | 100/100 · 32 / 175 |
| minor | 4/4 | 2 | 8 | 60/60 · 0.6 / 4 | 60/60 · 0.5 / 3 | 60/60 · 0.6 / 2 | 100/100 · 0.5 / 2 |
| minor | 4/4 | 4 | 16 | 60/60 · 2.0 / 19 | 60/60 · 0.9 / 6 | 60/60 · 2.1 / 12 | 100/100 · 1.3 / 13 |
| minor | 4/4 | 8 | 32 | 40/60 · 13 / 230 | 45/60 · 6.6 / 47 | 60/60 · 14 / 73 | 100/100 · 12 / 96 |
| minor | 4/4 | 12 | 48 | 9/60 · 22 / 1775 | 18/60 · 14 / 155 | 60/60 · 36 / 143 | 100/100 · 32 / 167 |
| minor | 4/4 | 16 | 64 | 6/60 · 122 / 3063 | 1/60 · 3.0 / 180 | 60/60 · 55 / 335 | 100/100 · 61 / 344 |
| minor | 6/8 | 2 | 12 | 60/60 · 1.8 / 13 | 60/60 · 0.8 / 12 | 60/60 · 1.1 / 9 | 100/100 · 0.9 / 11 |
| minor | 6/8 | 4 | 24 | 58/60 · 7.7 / 71 | 59/60 · 2.9 / 13 | 60/60 · 3.9 / 42 | 100/100 · 4.2 / 35 |
| minor | 6/8 | 8 | 48 | 9/60 · 24 / 4164 | 18/60 · 13 / 140 | 60/60 · 34 / 120 | 100/100 · 32 / 169 |
| minor | 6/8 | 12 | 72 | 0/60 · — / 2776 | 1/60 · 8.3 / 208 | 60/60 · 87 / 475 | 100/100 · 88 / 303 |
| minor | 6/8 | 16 | 96 | 0/60 · — / 2531 | 0/60 · — / 337 | 60/60 · 139 / 688 | 100/100 · 148 / 1397 |

## Against the targets

| Target | Result |
|---|---|
| First-seed success 100% in every setting, 0 cantus/unsolvable/invalid/error | Met: 24,000 phrases (every key, 10 seeds) and 20,000 (C, 100 seeds) |
| Species 1, 2, 3, 5: median ≤ 25 ms, worst ≤ 60 ms | Median ≤ 16 ms. Worst ≤ 18 ms except one 82 ms sample (noise, see above) |
| Fourth species ≤ 32 notes: median ≤ 20 ms, worst ≤ 150 ms | 12.5 ms / 96 ms over 100 seeds. In the 10-seed grid, four cells had a median of 20–29 ms. Those cells run the same search in every key, and that search's medians ranged from 14 to 29 ms across keys, so the spread is noise |
| Fourth species 36–64 notes: median ≤ 100 ms, worst ≤ 500 ms | 61 ms / 432 ms |
| Fourth species 72–96 notes: median ≤ 250 ms, worst ≤ 1.5 s | 149 ms / 1,397 ms (minor, 16 bars of 6/8) |
| Every phrase passes the student validator and the audit's profile tier | 0 invalid in all runs. The audit reports 0 profile violations |
| Broken ties ≤ floor(n/8), never two in a row, cadence never broken | Held in every phrase `scripts/fourth-species-breaks.ts` wrote: 1,600 phrases in D, both modes |
| ≥ 90% fully tied at ≤ 16 cantus notes | 97–100% (minor, 16 notes: 97 of 100) |

Broken-tie policy on real output, `bun scripts/fourth-species-breaks.ts --seeds 100 --key D` at the final commit:

```
mode  setting      notes cap | written fullyTied mostBreaks longestRun cadenceBroken attemptsMax invalid | ms median / max
major  2 of 3/4      6   0 | 100/100       100          0          0             0           9       0 | 0.7 / 10
major  2 of 4/4      8   1 | 100/100       100          0          0             0           9       0 | 1.0 / 7
major  4 of 4/4     16   2 | 100/100       100          0          0             0          19       0 | 0.7 / 7
major  4 of 6/8     24   3 | 100/100       100          0          0             0          21       0 | 1.4 / 8
major  8 of 4/4     32   4 | 100/100       100          0          0             0          22       0 | 2.6 / 13
major 12 of 4/4     48   6 | 100/100        93          4          1             0          27       0 | 7.5 / 78
major 16 of 4/4     64   8 | 100/100        79          6          1             0          27       0 | 11.0 / 129
major 16 of 6/8     96  12 | 100/100        32          8          1             0          27       0 | 61.5 / 326
minor  2 of 3/4      6   0 | 100/100       100          0          0             0          10       0 | 0.4 / 2
minor  2 of 4/4      8   1 | 100/100       100          0          0             0          11       0 | 0.7 / 4
minor  4 of 4/4     16   2 | 100/100        97          1          1             0          28       0 | 1.3 / 12
minor  4 of 6/8     24   3 | 100/100        78          3          1             0          29       0 | 4.2 / 33
minor  8 of 4/4     32   4 | 100/100        47          4          1             0          31       0 | 12.2 / 86
minor 12 of 4/4     48   6 | 100/100        16          6          1             0          30       0 | 31.2 / 162
minor 16 of 4/4     64   8 | 100/100         3          8          1             0          31       0 | 57.0 / 319
minor 16 of 6/8     96  12 | 100/100         0         12          1             0          34       0 | 136.9 / 1339
```

No phrase needed more than 34 of the 50 cantus attempts.

## Limits

- Timings are from Bun on a shared 4-core machine with other agents running; read them as ±50%. In the browser, rerolling 16 bars of minor 6/8 took 113–290 ms on the main thread.
- Nobody has listened to the output with ears. Playback was checked structurally: MIDI note-ons equal the attacks in both voices (tied notes are held), and ABC ties match the data.
- Long phrases are still repetitive, because the cantus is: four pitches over 64 notes (research fix 6). Runs of more than three 7–6 or 4–3 suspensions are not limited ([ADR 0008](../docs/adr/0008-fourth-species-broken-ties.md)).
