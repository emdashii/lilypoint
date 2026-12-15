import { createHash } from 'node:crypto';
import { WritePhrase } from '../src/write-phrase.js';

const HELP = `Fingerprint generated phrases so two versions of the generator can be
compared note for note.

  bun scripts/fingerprint-generator.ts --species 1,2,3,5 --seeds 300 > a.txt

Each line: species key mode meter bars seed, then a hash of the pitches,
durations, ties and spellings of both voices (or the error). Diff two outputs.`;

function arg(name: string): string | undefined {
	const i = process.argv.indexOf(`--${name}`);
	return i >= 0 ? process.argv[i + 1] : undefined;
}
if (process.argv.includes('--help')) { console.log(HELP); process.exit(0); }
const species = (arg('species') ?? '1,2,3,4,5').split(',').map(Number);
const seeds = Number(arg('seeds') ?? 300);
const settings: [string, string, string, number][] = [
	['C', 'major', '4/4', 4], ['D', 'minor', '4/4', 4], ['F#', 'minor', '3/4', 8],
	['Bb', 'major', '6/8', 2], ['A', 'minor', '2/4', 12], ['E', 'major', '4/4', 16],
	['C', 'minor', '6/8', 16], ['Eb', 'major', '6/8', 16], ['G', 'minor', '3/4', 16],
];
for (const s of species) for (const [key, mode, meter, bars] of settings) for (let seed = 1; seed <= seeds; seed += Math.max(1, Math.floor(seeds / 50))) {
	const writer = new WritePhrase(key, bars, s, meter);
	writer.setMode(mode);
	writer.setSeed(seed);
	let print: string;
	try {
		writer.writeThePhrase();
		const p = writer.getPhrase();
		const voice = (v: any[]) => v.map(n => `${n.getNote()}:${n.getDurationTicks()}:${n.getTied() ? 1 : 0}:${JSON.stringify(n.getSpelling() ?? null)}`).join(' ');
		print = createHash('sha1').update(voice(p.getUpperVoice()) + '|' + voice(p.getLowerVoice())).digest('hex').slice(0, 16);
	} catch (e) {
		print = 'error ' + (e instanceof Error ? e.message.slice(0, 40) : String(e));
	}
	console.log(`${s} ${key} ${mode} ${meter} ${bars} ${seed} ${print}`);
}
