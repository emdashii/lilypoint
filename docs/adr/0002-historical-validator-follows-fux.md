# The historical validator follows Fux's own examples

The historical profile is calibrated against Fux's models in `tests/fixtures/examples/`, so where Fux does something a stricter textbook forbids, the historical validator allows it:

- **Mid-phrase voice crossing is legal in every species.** Fux's examples cross. Only crossing on more than a third of the notes, or on the first or last note, is flagged.
- **Fourth species does not forbid a strong-beat unison with the cantus.** Species one to three do, but suspension figures can land on or resolve to the cantus pitch, and banning strong-beat unisons would reject legitimate suspension chains.

The student profile stays stricter; see [plans/counterpoint-profiles.md](../../plans/counterpoint-profiles.md). Second species not flagging perfects on consecutive downbeats is recorded in the [exercise audit](../../plans/exercise-audit.md#classification-by-rule).
