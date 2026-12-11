import { Note } from '../../src/note.js';
import { Phrase } from '../../src/phrase.js';
import { NoteType } from '../../src/types-and-globals.js';
import { KeyInfo } from '../../src/key.js';

/**
 * Generate a simple cantus firmus for testing
 * Returns an array of Note objects
 */
export function generateMockCantusFirmus(length: number = 4): Note[] {
	const pattern = [
		NoteType.Note_C4,
		NoteType.Note_D4,
		NoteType.Note_E4,
		NoteType.Note_F4,
		NoteType.Note_E4,
		NoteType.Note_D4,
		NoteType.Note_C4,
	];

	const notes: Note[] = [];
	for (let i = 0; i < length; i++) {
		notes.push(new Note(pattern[i % pattern.length], 4));
	}

	return notes;
}

/**
 * Generate a simple counterpoint line for testing
 */
export function generateMockCounterpoint(length: number = 4): Note[] {
	const pattern = [
		NoteType.Note_E4,
		NoteType.Note_F4,
		NoteType.Note_G4,
		NoteType.Note_A4,
		NoteType.Note_G4,
		NoteType.Note_F4,
		NoteType.Note_E4,
	];

	const notes: Note[] = [];
	for (let i = 0; i < length; i++) {
		notes.push(new Note(pattern[i % pattern.length], 4));
	}

	return notes;
}

/**
 * Create a mock phrase with valid first species counterpoint
 */
export function createMockFirstSpeciesPhrase(): Phrase {
	const phrase = new Phrase();

	const cantusFirmus = [
		NoteType.Note_C4,
		NoteType.Note_D4,
		NoteType.Note_E4,
		NoteType.Note_D4,
		NoteType.Note_C4,
	];

	const counterpoint = [
		NoteType.Note_C5,
		NoteType.Note_B4,
		NoteType.Note_C5,
		NoteType.Note_F4,
		NoteType.Note_E4,
	];

	const correctCounterpoint = [
		NoteType.Note_C5,
		NoteType.Note_F4,
		NoteType.Note_G4,
		NoteType.Note_F4,
		NoteType.Note_C5,
	];

	for (const note of cantusFirmus) {
		phrase.addNoteToLowerVoice(new Note(note, 4));
	}

	for (const note of correctCounterpoint) {
		phrase.addNoteToUpperVoice(new Note(note, 4));
	}

	phrase.setKey({ key: 'c', type: 'natural', mode: 'major', notes: [] });
	phrase.setTimeSignature('4/4');

	return phrase;
}

/**
 * Create a mock phrase that VIOLATES first species rules (for negative testing)
 */
export function createInvalidFirstSpeciesPhrase(): Phrase {
	const phrase = new Phrase();

	const cantusFirmus = [
		NoteType.Note_C4,
		NoteType.Note_D4,
		NoteType.Note_E4,
		NoteType.Note_D4,
	];

	const counterpoint = [
		NoteType.Note_G4,
		NoteType.Note_A4,
		NoteType.Note_B4,
		NoteType.Note_A4,
	];

	for (const note of cantusFirmus) {
		phrase.addNoteToLowerVoice(new Note(note, 4));
	}

	for (const note of counterpoint) {
		phrase.addNoteToUpperVoice(new Note(note, 4));
	}

	phrase.setKey({ key: 'c', type: 'natural', mode: 'major', notes: [] });
	phrase.setTimeSignature('4/4');

	return phrase;
}

/**
 * Create a mock KeyInfo object for testing
 */
export function createMockKeyInfo(
	key: string = 'c',
	mode: 'major' | 'minor' = 'major'
): KeyInfo {
	return {
		key,
		type: 'natural',
		mode,
		notes: []
	};
}

/**
 * Generate scale degrees for testing
 */
export function generateMockScaleDegrees(tonic: NoteType = NoteType.Note_C4, mode: 'major' | 'minor' = 'major'): number[] {
	const scalePattern = mode === 'major'
		? [0, 2, 4, 5, 7, 9, 11]
		: [0, 2, 3, 5, 7, 8, 10];

	return scalePattern.map(interval => tonic + interval);
}

/**
 * Create an array of Note objects from NoteType values
 */
export function createNotesFromValues(values: NoteType[], length: number = 4): Note[] {
	return values.map(v => new Note(v, length));
}

/**
 * Generate a random valid cantus firmus
 * (Uses basic counterpoint rules: stepwise motion, ends on tonic)
 */
export function generateRandomCantusFirmus(length: number, tonic: NoteType, scaleDegrees: number[]): Note[] {
	const notes: Note[] = [];

	notes.push(new Note(tonic, 4));

	for (let i = 1; i < length - 1; i++) {
		const previousNote = notes[i - 1].getNote();

		const nearbyDegrees = scaleDegrees.filter(degree =>
			Math.abs(degree - previousNote) <= 4 && degree !== previousNote
		);

		if (nearbyDegrees.length > 0) {
			const randomIndex = Math.floor(Math.random() * nearbyDegrees.length);
			notes.push(new Note(nearbyDegrees[randomIndex] as NoteType, 4));
		} else {
			notes.push(new Note(previousNote + 2 as NoteType, 4));
		}
	}

	notes.push(new Note(tonic, 4));

	return notes;
}
