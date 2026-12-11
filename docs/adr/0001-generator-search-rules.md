# Generator search rules

The counterpoint generator narrows its search with rules a reader could take for bugs or arbitrary numbers. Each one was chosen on purpose:

- **Cantus range is 15 semitones (a minor tenth).** `CantusFirmus` lets the span between the lowest and highest note exceed the textbook octave, up to 15 semitones. A major tenth would be 16.
- **Counterpoint spacing is capped at 16 semitones above the cantus.** That is the textbook student spacing of a major tenth. It is stricter than the historical validator's hard limit of 20, which admits Fux's compound fifths, so generated output also satisfies the student profile's tenth limit.
- **A weak-beat dissonance commits to its exit when it is placed.** Under the passing-and-neighbor policy the engine picks the leaving direction at that moment (70% continue, which makes a passing tone; 30% reverse, which makes a neighbor) instead of leaving both open, because an obligation carries exactly one required step direction for the next slot.
- **Tied notes use fixed weights.** In the syncopated species a candidate that ties over from the previous note gets weight 20 if consonant and 40 if dissonant, in place of the melodic-motion weights. Ligatures are the point of the species, dissonant ties (true suspensions) are the ideal, and motion weights mean nothing for a held note.
- **Suspensions are prepared one slot ahead.** When the next slot may tie from the current one, the engine doubles the weight of pitches that lie above the next cantus note within the spacing limit, so they can be held over the barline, and doubles it again when the held pitch would be a second, fourth, or seventh against that note, so a real dissonant suspension results.

Related decisions already recorded elsewhere: the minor-mode leading tone only at the penultimate slot and the 50-attempt retry with a new cantus ([counterpoint audit](../../plans/counterpoint-audit.md#numbered-work-completed-in-order), items 1, 3, and 6), and the cantus climax rules ([exercise audit](../../plans/exercise-audit.md#generator-bug-degenerate-cantus-lines)).
