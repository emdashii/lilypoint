import { describe, test, expect } from 'bun:test';
import { renderLilyPond, LILYPOND_VERSION } from '../../src/export-to-file.js';
import { Phrase } from '../../src/phrase.js';
import { Note } from '../../src/note.js';
import { NoteType } from '../../src/types-and-globals.js';
import { getKey } from '../../src/key.js';

const render = (...phrases: Phrase[]) => renderLilyPond(phrases, { title: 'Title', composer: 'Composer' });

describe('renderLilyPond', () => {
	describe('score', () => {
		test('should write the notes in order', () => {
			const phrase = createTestPhrase();
			const output = render(phrase);

			expect(output).toContain("c''4 d''4 e''4");
		});

		test('should start with a version statement', () => {
			const phrase = createTestPhrase();
			const output = render(phrase);

			expect(output.startsWith(`\\version "${LILYPOND_VERSION}"\n`)).toBe(true);
			expect(LILYPOND_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
		});

		test('should include header information', () => {
			const phrase = createTestPhrase();
			const output = renderLilyPond([phrase], { title: 'My Test Title', composer: 'My Composer' });

			expect(output).toContain('\\header');
			expect(output).toContain('title = "My Test Title"');
			expect(output).toContain('composer = "My Composer"');
			expect(output).toContain('tagline');
		});

		test('names every phrase with letters only, which is all LilyPond allows', () => {
			const output = render(...Array.from({ length: 60 }, createTestPhrase));
			const defined = [...output.matchAll(/^(\S+) = \{ \\clef/gm)].map(m => m[1]);

			expect(defined.filter(name => !/^[A-Za-z]+$/.test(name))).toEqual([]);
			expect(new Set(defined).size).toBe(120);
			for (const name of defined) expect(output).toContain(`\t\\${name}\n`);
		});

		test('escapes quotes and backslashes in the title and composer', () => {
			const output = renderLilyPond([createTestPhrase()], { title: 'Study "A"', composer: 'A\\B' });

			expect(output).toContain('title = "Study \\"A\\""');
			expect(output).toContain('composer = "A\\\\B"');
		});

		test('should include paper settings', () => {
			const phrase = createTestPhrase();
			const output = render(phrase);

			expect(output).toContain('\\paper');
			expect(output).toContain('system-system-spacing');
		});

		test('should include score structure', () => {
			const phrase = createTestPhrase();
			const output = render(phrase);

			expect(output).toContain('\\score');
			expect(output).toContain('\\layout');
			expect(output).toContain('\\midi');
		});

		test('should include phrase definitions', () => {
			const phrase = createTestPhrase();
			const output = render(phrase);

			expect(output).toContain('topPhraseOne');
			expect(output).toContain('bottomPhraseOne');
		});

		test('should include staff and voice structure', () => {
			const phrase = createTestPhrase();
			const output = render(phrase);

			expect(output).toContain('\\new Staff');
			expect(output).toContain('\\new Voice = "upper"');
			expect(output).toContain('\\new Voice = "lower"');
		});

		test('should include clef, key, and time signature', () => {
			const phrase = createTestPhrase();
			const output = render(phrase);

			expect(output).toContain('\\clef "treble"');
			expect(output).toContain('\\key');
			expect(output).toContain('\\time 4/4');
		});


		test('should handle multiple phrases', () => {
			const phrase1 = createTestPhrase();
			const phrase2 = createTestPhrase();

			const output = render(phrase1, phrase2);

			expect(output).toContain('topPhraseOne');
			expect(output).toContain('bottomPhraseOne');
			expect(output).toContain('topPhraseTwo');
			expect(output).toContain('bottomPhraseTwo');
		});

		test('should use sharp notation for sharp keys', () => {
			const phrase = new Phrase();
			const keyInfo = getKey('G', 'major');

			phrase.setKey(keyInfo);
			phrase.addNoteToUpperVoice(new Note(NoteType.Note_F4_sharp, 4));
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_F4_sharp, 4));

			const output = render(phrase);

			expect(output).toContain('fis');
		});

		test('should use flat notation for flat keys', () => {
			const phrase = new Phrase();
			const keyInfo = getKey('F', 'major');

			phrase.setKey(keyInfo);
			phrase.addNoteToUpperVoice(new Note(NoteType.Note_B4_flat, 4));
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_B4_flat, 4));

			const output = render(phrase);

			expect(output).toContain('bes');
		});

		test('should handle different time signatures', () => {
			const phrase = createTestPhrase();
			phrase.setTimeSignature('3/4');

			const output = render(phrase);

			expect(output).toContain('\\time 3/4');
		});

		test('should handle empty phrase', () => {
			const phrase = new Phrase();

			const output = render(phrase);

			expect(output).toBeDefined();
			expect(output).toContain('topPhraseOne');
			expect(output).toContain('bottomPhraseOne');
		});
	});

	describe('note conversion', () => {
		test('should convert middle C correctly', () => {
			const phrase = new Phrase();

			phrase.addNoteToUpperVoice(new Note(NoteType.Note_C4, 4));
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_C4, 4));

			const output = render(phrase);

			expect(output).toContain("c'4");
		});

		test('should convert different octaves correctly', () => {
			const phrase = new Phrase();

			phrase.addNoteToUpperVoice(new Note(NoteType.Note_C3, 4));
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_C5, 4));

			const output = render(phrase);

			expect(output).toContain('c4');
			expect(output).toContain("c''4");
		});

		test('should convert different note lengths', () => {
			const phrase = new Phrase();

			phrase.addNoteToUpperVoice(new Note(NoteType.Note_C4, 1));
			phrase.addNoteToUpperVoice(new Note(NoteType.Note_D4, 2));
			phrase.addNoteToUpperVoice(new Note(NoteType.Note_E4, 4));
			phrase.addNoteToUpperVoice(new Note(NoteType.Note_F4, 8));

			phrase.addNoteToLowerVoice(new Note(NoteType.Note_C4, 1));
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_D4, 2));
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_E4, 4));
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_F4, 8));

			const output = render(phrase);

			expect(output).toContain("c'1");
			expect(output).toContain("d'2");
			expect(output).toContain("e'4");
			expect(output).toContain("f'8");
		});
	});

	describe('tie output', () => {
		test('should append ~ to tied notes in LilyPond output', () => {
			const phrase = new Phrase();

			const tiedNote = new Note(NoteType.Note_C4, 4);
			tiedNote.setTied(true);
			const nextNote = new Note(NoteType.Note_C4, 4);

			phrase.addNoteToUpperVoice(tiedNote);
			phrase.addNoteToUpperVoice(nextNote);
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_C4, 4));
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_C4, 4));

			const output = render(phrase);

			expect(output).toContain("c'4~");
		});

		test('should not append ~ to non-tied notes', () => {
			const phrase = new Phrase();

			const note1 = new Note(NoteType.Note_C4, 4);
			const note2 = new Note(NoteType.Note_D4, 4);

			phrase.addNoteToUpperVoice(note1);
			phrase.addNoteToUpperVoice(note2);
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_C4, 4));
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_D4, 4));

			const output = render(phrase);

			expect(output).not.toContain('~');
		});

		test('should handle mixed tied and non-tied notes', () => {
			const phrase = new Phrase();

			const note1 = new Note(NoteType.Note_G4, 8);
			note1.setTied(true);
			const note2 = new Note(NoteType.Note_G4, 8);
			const note3 = new Note(NoteType.Note_A4, 8);

			phrase.addNoteToUpperVoice(note1);
			phrase.addNoteToUpperVoice(note2);
			phrase.addNoteToUpperVoice(note3);
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_C4, 4));
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_C4, 8));

			const output = render(phrase);

			expect(output).toContain("g'8~");
			expect(output).toContain("a'8");
			expect(output).not.toContain("a'8~");
		});

		test('should output tie with flat notation in flat keys', () => {
			const phrase = new Phrase();
			const keyInfo = getKey('F', 'major');

			phrase.setKey(keyInfo);

			const tiedNote = new Note(NoteType.Note_B4_flat, 4);
			tiedNote.setTied(true);
			const nextNote = new Note(NoteType.Note_B4_flat, 4);

			phrase.addNoteToUpperVoice(tiedNote);
			phrase.addNoteToUpperVoice(nextNote);
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_C4, 4));
			phrase.addNoteToLowerVoice(new Note(NoteType.Note_C4, 4));

			const output = render(phrase);

			expect(output).toContain("bes'4~");
		});
	});

	describe('phrase numbering', () => {
		test('should number phrases correctly from 1 to 10', () => {

			const output = render(...Array.from({ length: 10 }, createTestPhrase));

			expect(output).toContain('topPhraseOne');
			expect(output).toContain('topPhraseTwo');
			expect(output).toContain('topPhraseThree');
			expect(output).toContain('topPhraseFour');
			expect(output).toContain('topPhraseFive');
			expect(output).toContain('topPhraseSix');
			expect(output).toContain('topPhraseSeven');
			expect(output).toContain('topPhraseEight');
			expect(output).toContain('topPhraseNine');
			expect(output).toContain('topPhraseTen');
		});
	});
});

function createTestPhrase(): Phrase {
	const phrase = new Phrase();
	const keyInfo = getKey('C', 'major');

	phrase.setKey(keyInfo);
	phrase.setTimeSignature('4/4');
	phrase.setMode('major');

	phrase.addNoteToUpperVoice(new Note(NoteType.Note_C5, 4));
	phrase.addNoteToUpperVoice(new Note(NoteType.Note_D5, 4));
	phrase.addNoteToUpperVoice(new Note(NoteType.Note_E5, 4));

	phrase.addNoteToLowerVoice(new Note(NoteType.Note_C4, 4));
	phrase.addNoteToLowerVoice(new Note(NoteType.Note_D4, 4));
	phrase.addNoteToLowerVoice(new Note(NoteType.Note_E4, 4));

	return phrase;
}
