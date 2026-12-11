# Saved state stays readable, and browser storage is optional

Shared links, drafts, and saved scores are the only copy of a user's work, so the rooms keep reading old formats instead of bumping a version and rejecting them, and they keep working when storage fails.

- **Tempo is a whole number from 30 to 200.** Typed tempo is rounded and clamped (blank or zero means 80) so a phrase spec round-trips exactly. The tempo field applies a value while typing only when it already equals its normalized form, so the keystroke "1" on the way to "120" is not applied; anything else is normalized on change or blur.
- **Old fractional-tempo links still load.** Links saved before the whole-number rule could hold a tempo like 30.5, whose dot splits the dot-separated phrase spec into eight fields instead of seven. `decodeSpecs()` joins fields seven and eight back into one tempo and normalizes it (30.5 becomes 31).
- **Early schema-1 score files may lack key metadata.** `restore()` falls back to the key signature derived from the stored key and mode when `keyInfo` is missing. Newer saves store the exact key metadata, and `restore()` still checks it against the key and mode.
- **Storage failures are swallowed on purpose.** If `localStorage` or `sessionStorage` throws (disabled or over quota), the empty `catch` blocks let the page continue: the theme toggle applies to the current page only, the URL still holds the editing state, and the collection can still be exported.
- **The theme key is shared.** The prototypes and rooms store the theme under the `localStorage` key `theme`, the same key the classic page uses, so one choice carries across old and new pages. With no stored choice, `[data-theme]` falls back to the system `prefers-color-scheme`.

The README records the schema version, draft replacement by `?p=` URLs, and storage-failure export under [Saved practice collection](../../README.md#saved-practice-collection) and [UI prototypes](../../README.md#ui-prototypes).
