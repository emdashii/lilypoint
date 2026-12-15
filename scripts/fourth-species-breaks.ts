import { WritePhrase } from '../src/write-phrase.js';
import { CantusFirmus } from '../src/cantus-firmus.js';
import { phraseToTimedVoices } from '../src/validation/timed-events.js';
import { FourthSpeciesValidator } from '../src/validation/species-validator.js';
import { maxBrokenTies } from '../src/validation/student-rules.js';

const HELP = `Check the broken-tie policy on phrases the generator really writes.

  bun scripts/fourth-species-breaks.ts --seeds 100 --key D

For each mode and length, writes fourth species with WritePhrase and reports:
phrases written, fully tied, most broken ties in one phrase against the cap,
longest run of broken ties, broken ties on the last two interior downbeats,
cantus attempts needed (max), student-validator failures, and time.`;
if (process.argv.includes('--help')) { console.log(HELP); process.exit(0); }

function arg(name: string, fallback: string): string {
	const i = process.argv.indexOf(`--${name}`);
	return i >= 0 ? process.argv[i + 1] : fallback;
}
const seeds = Number(arg('seeds', '100'));
const key = arg('key', 'D');
const SETTINGS: [string, number][] = [['3/4', 2], ['4/4', 2], ['4/4', 4], ['6/8', 4], ['4/4', 8], ['4/4', 12], ['4/4', 16], ['6/8', 16]];

const original = CantusFirmus.prototype.generate;
let attempts = 0;
CantusFirmus.prototype.generate = function () { attempts++; return original.call(this); };

console.log('mode  setting      notes cap | written fullyTied mostBreaks longestRun cadenceBroken attemptsMax invalid | ms median / max');
for (const mode of ['major', 'minor']) for (const [meter, bars] of SETTINGS) {
	const beats = Number(meter.split('/')[0]);
	const notes = bars * beats;
	const cap = maxBrokenTies(notes);
	let written = 0, fullyTied = 0, mostBreaks = 0, longestRun = 0, cadenceBroken = 0, attemptsMax = 0, invalid = 0;
	const times: number[] = [];
	for (let seed = 1; seed <= seeds; seed++) {
		const writer = new WritePhrase(key, bars, 4, meter);
		writer.setMode(mode);
		writer.setSeed(seed);
		attempts = 0;
		const start = performance.now();
		try { writer.writeThePhrase(); } catch { continue; }
		times.push(performance.now() - start);
		attemptsMax = Math.max(attemptsMax, attempts);
		written++;
		const phrase = writer.getPhrase();
		if (new FourthSpeciesValidator('student').validatePhrase(phrase).length) invalid++;
		const { upper, lower } = phraseToTimedVoices(phrase);
		const heldInto = (i: number) => {
			const downbeat = upper.findIndex(e => Math.abs(e.start - lower[i].start) < 1e-9);
			return downbeat > 0 && upper[downbeat - 1].tiedToNext;
		};
		let breaks = 0, run = 0;
		for (let i = 1; i < lower.length - 1; i++) {
			if (heldInto(i)) { run = 0; continue; }
			breaks++; run++;
			longestRun = Math.max(longestRun, run);
			if (i >= lower.length - 3) cadenceBroken++;
		}
		if (breaks === 0) fullyTied++;
		mostBreaks = Math.max(mostBreaks, breaks);
	}
	times.sort((a, b) => a - b);
	const median = times.length ? times[Math.floor(times.length / 2)] : NaN;
	console.log(`${mode.padEnd(5)} ${String(bars).padStart(2)} of ${meter}  ${String(notes).padStart(5)} ${String(cap).padStart(3)} | ${written}/${seeds} ${String(fullyTied).padStart(9)} ${String(mostBreaks).padStart(10)} ${String(longestRun).padStart(10)} ${String(cadenceBroken).padStart(13)} ${String(attemptsMax).padStart(11)} ${String(invalid).padStart(7)} | ${median.toFixed(1)} / ${(times.at(-1) ?? NaN).toFixed(0)}`);
}
