# Tests use independent expectations and legal controls

A test that derives its expected value from the code under test agrees with that code's bugs, and a negative test passes against a validator that rejects everything. The suite guards against both:

- **Expected values are written out.** Cantus tests hard-code each key's tonic piano index and the major and natural-minor scale intervals instead of calling the generator's key and scale helpers ([test quality](../../plans/test-quality.md#cleanup-decisions)).
- **Every broken case has a legal control.** Dissonance-treatment tests pair a legal line (a weak passing dissonance that must be accepted) with a broken version that keeps the rhythm and total duration and changes only pitches, and the broken version must be flagged under the specific rule name.
- **A gate test isolates the one rule it proves.** To show the publishing gate applies student rules the historical profile lacks, the test respells the opening note one letter lower (C as B-sharp, G as F-double-sharp). The sound is unchanged, so no pitch rule can fire; only the student spelling rule may reject it, and the historical validator must still accept it.
- **Unreachable recovery paths are reached by injection.** Since the October 2026 cantus fix no supported setting is known to exhaust the cantus search, so `test/proto-generation.mjs` stubs `CantusFirmus.prototype.generate` to throw the exhaustion error and drive the Write room's retry with the next seed.
- **The cantus grid uses real phrase lengths.** Besides 3 (the shortest legal line), 4, 8, and 16, it covers 32 and 64, the cantus lengths of eight- and sixteen-bar 4/4 phrases with one cantus note per quarter beat.

The exercise audit's self-check against the Fux fixtures and hand-written clean and broken pairs is recorded in [plans/exercise-audit.md](../../plans/exercise-audit.md) and [plans/test-quality.md](../../plans/test-quality.md#coverage-retained).
