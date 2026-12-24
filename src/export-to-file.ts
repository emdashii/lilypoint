import { pitchToken, spellPitch } from './pitch.js';
import { TICKS_PER_WHOLE } from './note.js';
import { Note } from './note.js';
import { Phrase } from './phrase.js';
import { KeyInfo } from './key.js';

/** LilyPond release the generated output is written for. */
export const LILYPOND_VERSION = "2.26.0";

export interface ScoreHeader {
	title: string;
	composer: string;
}

export function renderLilyPond(phrases: Phrase[], { title, composer }: ScoreHeader): string {
	let output = "";

	output += `\\version "${LILYPOND_VERSION}"\n\n`;

	output += "\\header {\n";
	output += `title = "${escapeString(title)}"\n`;
	output += `composer = "${escapeString(composer)}"\n`;
	output += 'tagline = "Generated using lilypoint at lilypoint.mazzaella.com"\n';
	output += "}\n";
	output += "\\paper {\n";
	output += "\tsystem-system-spacing.basic-distance = #16\n";
	output += "}\n\n\n";

	let numPhrases = 0;
	for (const phrase of phrases) {
		output += writePhrase(phrase, ++numPhrases);
	}

	output += "\\score {\n";
	output += "\t<<\n";
	output += '\t\t\\new Staff {\n';
	output += '\t\t\t\\new Voice = "upper" {\n';

	for (let i = 1; i <= numPhrases; i++) {
		const phraseNumberWord = numberToWord(i);
		output += `\t\t\t\t\\topPhrase${phraseNumberWord}\n`;
	}
	output += "\t\t\t}\n";
	output += "\t\t}\n";

	output += '\t\t\\new Staff {\n';
	output += '\t\t\t\\new Voice = "lower" {\n';

	for (let i = 1; i <= numPhrases; i++) {
		const phraseNumberWord = numberToWord(i);
		output += `\t\t\t\t\\bottomPhrase${phraseNumberWord}\n`;
	}
	output += "\t\t\t}\n";
	output += "\t\t}\n";

	output += "\t>>\n";
	output += "\t\\layout{}\n";
	output += "\t\\midi{}\n";
	output += "}\n";

	return output;
}

function writePhrase(phrase: Phrase, phraseNumber: number): string {
	let output = "";
	const phraseNumberWord = numberToWord(phraseNumber);
	const topPhraseName = `topPhrase${phraseNumberWord}`;
	const bottomPhraseName = `bottomPhrase${phraseNumberWord}`;

	output += `% Phrase ${phraseNumber}\n`;
	output += `${topPhraseName} = { \\clef "treble" \\key ${phrase.getKeyString()} \\${phrase.getKey().mode} \\time ${phrase.getTimeSig()}\n`;

	output += writeVoice(phrase.getUpperVoice(), phrase);

	output += '\\bar "||" }\n';

	output += `${bottomPhraseName} = { \\clef "treble" \\key ${phrase.getKeyString()} \\${phrase.getKey().mode} \\time ${phrase.getTimeSig()}\n`;

	output += writeVoice(phrase.getLowerVoice(), phrase);

	output += "}\n";

	return output;
}

function convertNoteToOutput(note: Note, keyInfo?: KeyInfo): string {
	const token = note.isRest() ? 'r' : pitchToken(note.getSpelling() ?? spellPitch(note.getNote(), keyInfo ?? { notes: [], type: 'is' } as unknown as KeyInfo));
	let ticks = note.getDurationTicks();
	const parts: string[] = [];
	while (ticks > 0) {
		const size = Math.min(TICKS_PER_WHOLE, 2 ** Math.floor(Math.log2(ticks)));
		let used = size;
		let duration = String(TICKS_PER_WHOLE / size);
		if (size >= 2 && ticks >= size * 1.5) { used *= 1.5; duration += '.'; }
		ticks -= used;
		parts.push(token + duration + (!note.isRest() && (ticks > 0 || note.getTied()) ? '~' : ''));
	}
	return parts.join(' ');
}

function writeVoice(voice: Note[], phrase: Phrase): string {
	const [beats, unit] = phrase.getTimeSig().split('/').map(Number);
	const barTicks = beats * TICKS_PER_WHOLE / unit;
	let onset = 0;
	const tokens: string[] = [];
	for (const note of voice) {
		let remaining = note.getDurationTicks();
		while (remaining > 0) {
			const duration = Math.min(remaining, barTicks - onset % barTicks);
			const part = note.scaled(1);
			part.setDurationTicks(duration);
			remaining -= duration;
			part.setTied(!part.isRest() && (remaining > 0 || note.getTied()));
			tokens.push(convertNoteToOutput(part, phrase.getKey()));
			onset += duration;
		}
	}
	return ' ' + tokens.join(' ');
}

function numberToWord(num: number): string {
	const words = [
		'', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
		'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'
	];
	
	return num <= 20 ? words[num] : words[20] + numberToWord(num - 20);
}

function escapeString(text: string): string {
	return text.replace(/[\\"]/g, '\\$&');
}
