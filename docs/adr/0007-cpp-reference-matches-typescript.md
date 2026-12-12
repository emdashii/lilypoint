# The C++ reference reproduces the TypeScript output

`Music Project/` is the original C++ generator. It is kept so `test/compare-outputs.sh` can diff its LilyPond output against the TypeScript generator's for the same seed (see the [README](../../README.md#cross-implementation-comparison-c-vs-typescript)). That requires the C++ code to follow TypeScript where it would naturally differ:

- **The random routine copies TypeScript's bit for bit.** `xorshift32.h` implements the same function as `createRandom()` in `src/random.ts` (`imul` and unsigned shifts on `uint32_t` wraparound, divided by 2^32), so a `--seed` yields the same sequence in both. The name "xorshift32" is inaccurate.
- **Octaves use floor division.** C++ integer division truncates toward zero, while TypeScript computes `Math.floor((scaleDegree - 1) / 7)`. For scale degrees below the tonic the C++ code uses `(sd - 6) / 7` to match.

Two C++ choices explain known differences:

- **Pitches are piano-key indexes.** Both implementations number the 88 keys from A0 = 0 to C8 = 87, so a half-step distance is plain subtraction; a sharp and its enharmonic flat share one integer.
- **C++ always spells sharps.** Because a sharp and its flat share a `NoteType` value, a `switch` can hold only one case per black key, so the LilyPond conversion writes `ais`, never `bes`. TypeScript spells by key, which is the documented F-major mismatch. The comparison also uses only keys C to G, because `convertKeyToNote()` puts A-flat to B in octave 3 in C++ and octave 4 in TypeScript.
