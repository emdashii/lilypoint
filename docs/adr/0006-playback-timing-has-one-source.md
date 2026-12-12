# Playback timing has one source

Sound, note highlighting, progress, and range boundaries must not drift apart, so each player except prototype 03's derives all of them from a single clock instead of keeping a second timing model in step with the engraving.

- **Prototype 01 (Verovio)** plays from Verovio's own MIDI and timemap, so the sound and the highlighting come from the toolkit that engraved the page.
- **The Piano transport** uses one audio-clock position for range boundaries, the progress display, and highlighting.
- **Prototype 03 does not follow this rule.** It starts the abcjs sampled piano and an abcjs `TimingCallbacks` for highlighting side by side, and ends or loops the exercise with a `setTimeout`, so the three can drift apart. It uses the prototype player only for count-in clicks.
- **The prototype player (01, 02, 04, and 06) synthesizes its tone** with Web Audio (two detuned oscillators, a low-pass filter, a plucked envelope), so playback needs no sample download. Prototype 05 has no playback. Prototypes 07 and 08 and the main rooms use the abcjs sampled piano instead. `Player.stop()` fades out and disconnects the master gain node and makes a new one, which cuts every oscillator already scheduled without tracking each one.
