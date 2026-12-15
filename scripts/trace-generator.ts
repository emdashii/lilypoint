import { createRandom } from '../src/random.js';
import { CantusFirmus } from '../src/cantus-firmus.js';
import { getKey } from '../src/key.js';
import { Note } from '../src/note.js';
import { Phrase } from '../src/phrase.js';
import { spellPitch } from '../src/pitch.js';
import { SpeciesEngine, CpSlot, SolvedNote, uniformSlots, syncopatedSlots, floridSlots, solvedToNotes, EngineOptions } from '../src/species-engine.js';
import { FirstSpeciesValidator, SecondSpeciesValidator, ThirdSpeciesValidator, FourthSpeciesValidator, FifthSpeciesValidator } from '../src/validation/species-validator.js';
import { TICKS_PER_WHOLE } from '../src/note.js';

const HELP = `Trace why the generator fails for one setting. Repeats the loop in
WritePhrase.writeProperSpeciesCounterpoint with the same seeded random stream,
so the cantus firmi are the ones the generator really tries, and records for
every attempt whether the search solved it, proved it unsolvable, or ran out of
node budget, how far it got, and what the validator rejected.

  bun scripts/trace-generator.ts --species 4 --key D --mode minor --meter 4/4 --bars 16 --seeds 20
    --show 3          print the first 3 unsolved cantus firmi as scale degrees
    --example         print the first written phrase as scale degrees (~ = tied to the next note)
    --budget 2000000  raise the node budget to tell slow from impossible
    --attempts 1      cantus attempts per seed (default 50, as in WritePhrase)

For fourth species it also counts interior downbeats that are not tied (broken
ties). It reads private engine fields and changes no generator code.`;
if (process.argv.includes('--help')) { console.log(HELP); process.exit(0); }

function arg(name: string, fallback: string): string {
	const i = process.argv.indexOf(`--${name}`);
	return i >= 0 ? process.argv[i + 1] : fallback;
}
const species = Number(arg('species', '4'));
const keyName = arg('key', 'D');
const mode = arg('mode', 'minor');
const meter = arg('meter', '4/4');
const bars = Number(arg('bars', '16'));
const seeds = Number(arg('seeds', '20'));
const show = Number(arg('show', '0'));
const budget = Number(arg('budget', '200000'));
const maxAttempts = Number(arg('attempts', '50'));
const example = process.argv.includes('--example');

const [beats, unit] = meter.split('/').map(Number);
const cfLength = bars * beats;
const tonicOf: Record<string, number> = { C: 39, Db: 40, D: 41, Eb: 42, E: 43, F: 44, 'F#': 45, G: 46, Ab: 47, A: 48, Bb: 49, B: 50, Gb: 45 };
const pattern = mode === 'minor' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
const scaleDegrees = pattern.map(i => tonicOf[keyName] + i);
const key = getKey(keyName, mode);

export function slotsFor(n: number, random: () => number): CpSlot[] {
	if (species === 4) return syncopatedSlots(n);
	if (species === 5) return floridSlots(n, random);
	return uniformSlots(n, ([1, 2, 4] as const)[species - 1]);
}
const weakDissonance = (['none', 'passing', 'passing+neighbor', 'none', 'passing+neighbor'] as const)[species - 1];

function degree(pitch: number, tonic: number): string {
	const rel = pitch - tonic, octave = Math.floor(rel / 12), pc = ((rel % 12) + 12) % 12;
	const index = pattern.indexOf(pc);
	return (index < 0 ? `#${pattern.indexOf(pc - 1) + 1}` : String(index + 1)) + (octave > 0 ? "'".repeat(octave) : octave < 0 ? ','.repeat(-octave) : '');
}

function assemble(counterpoint: Note[], cantus: Note[]): Phrase {
	const phrase = new Phrase(counterpoint.map(n => n.scaled(unit)), cantus.map(n => n.scaled(unit)), key);
	phrase.setTimeSignature(meter);
	for (const voice of [phrase.getLowerVoice(), phrase.getUpperVoice()]) {
		for (let i = 0; i < voice.length; i++) {
			const note = voice[i];
			if (note.isRest()) continue;
			const leadingLetter = 'cdefgab'[('cdefgab'.indexOf(keyName[0].toLowerCase()) + 6) % 7];
			const isLeading = mode === 'minor' && i === voice.length - 2 && voice[i + 1].getNote() - note.getNote() === 1;
			note.setSpelling(spellPitch(note.getNote(), key, isLeading ? leadingLetter : undefined));
		}
	}
	return phrase;
}

const stats = {
	phrases: 0, phrasesOk: 0, attempts: 0, solved: 0, exhausted: 0, budget: 0, cantusFailed: 0, invalid: 0,
	attemptsToSuccess: [] as number[], firstAttemptOk: 0, ms: [] as number[],
	breaks: [] as number[], breakShare: [] as number[], breakRun: [] as number[],
	deepestFromEnd: new Map<number, number>(),
	deepestFromStart: new Map<number, number>(),
	nodes: { solved: [] as number[], exhausted: [] as number[] },
	violations: new Map<string, number>(),
	blockPattern: new Map<string, number>(),
};
const bump = <K>(map: Map<K, number>, k: K) => map.set(k, (map.get(k) ?? 0) + 1);
let shown = 0;

for (let seed = 1; seed <= seeds; seed++) {
	const random = createRandom(seed);
	const started = performance.now();
	stats.phrases++;
	let ok = false;
	for (let attempt = 1; attempt <= maxAttempts && !ok; attempt++) {
		stats.attempts++;
		let cantus: Note[];
		try {
			cantus = new CantusFirmus(keyName, cfLength, mode, random).generate();
		} catch {
			stats.cantusFailed++;
			break;
		}
		const cf = cantus.map(n => n.getNote());
		const options: EngineOptions = { minor: mode === 'minor', student: true, key, random, weakDissonance, allowRepeat: species === 1, nodeBudget: budget };
		const engine = new SpeciesEngine(cf, scaleDegrees, options);
		const slots = slotsFor(cf.length, random);
		let deepest = 0;
		const inner = (engine as any).candidatesFor.bind(engine);
		(engine as any).candidatesFor = (s: CpSlot[], index: number, a: SolvedNote[], o: unknown) => { deepest = Math.max(deepest, index); return inner(s, index, a, o); };
		const solved = engine.solve(slots);
		const nodes = (engine as any).nodesVisited as number;
		if (!solved) {
			const hitBudget = nodes > budget;
			if (hitBudget) stats.budget++; else stats.exhausted++;
			if (!hitBudget) stats.nodes.exhausted.push(nodes);
			const at = slots[deepest].cfIndex;
			bump(stats.deepestFromEnd, cf.length - 1 - at);
			bump(stats.deepestFromStart, at);
			const d = (i: number) => i < 0 || i >= cf.length ? '-' : degree(cf[i], cf[0]);
			bump(stats.blockPattern, `${slots[deepest].beatPos === 0 ? 'strong' : 'weak'} cf[${at <= 2 ? at : at >= cf.length - 3 ? `n-${cf.length - 1 - at}` : 'mid'}] ${d(at - 2)} ${d(at - 1)} [${d(at)}] ${d(at + 1)}`);
			if (shown < show) {
				shown++;
				console.log(`seed ${seed} attempt ${attempt}: ${hitBudget ? 'budget' : 'exhausted'} after ${nodes} nodes, deepest slot ${deepest}/${slots.length - 1} (cantus note ${at} of ${cf.length - 1})`);
				console.log('  cantus degrees: ' + cf.map(p => degree(p, cf[0])).join(' '));
			}
			continue;
		}
		stats.solved++;
		stats.nodes.solved.push(nodes);
		const notes = species === 4 ? [Note.rest(TICKS_PER_WHOLE / 2), ...solvedToNotes(solved)] : solvedToNotes(solved);
		const Validator = [FirstSpeciesValidator, SecondSpeciesValidator, ThirdSpeciesValidator, FourthSpeciesValidator, FifthSpeciesValidator][species - 1];
		const violations = new Validator('student').validatePhrase(assemble(notes, cantus));
		if (violations.length) {
			stats.invalid++;
			for (const rule of new Set(violations.map(v => v.rule))) bump(stats.violations, rule);
			if (shown < show) {
				shown++;
				console.log(`seed ${seed} attempt ${attempt}: solved but invalid: ${JSON.stringify(violations.slice(0, 3))}`);
				console.log('  cantus degrees: ' + cf.map(p => degree(p, cf[0])).join(' '));
				console.log('  counterpoint:   ' + solved.map(s => degree(s.pitch, cf[0]) + (s.tiedToNext ? '~' : '')).join(' '));
			}
			continue;
		}
		ok = true;
		if (attempt === 1) stats.firstAttemptOk++;
		if (species === 4) {
			let broken = 0, interior = 0, run = 0, longest = 0;
			slots.forEach((slot, i) => {
				if (!slot.mayTieFromPrev) return;
				interior++;
				if (solved[i - 1].tiedToNext) { run = 0; return; }
				broken++;
				longest = Math.max(longest, ++run);
			});
			stats.breaks.push(broken);
			stats.breakShare.push(interior ? broken / interior : 0);
			stats.breakRun.push(longest);
		}
		if (example && stats.attemptsToSuccess.length === 0) {
			console.log(`seed ${seed} attempt ${attempt}: written`);
			console.log('  cantus degrees: ' + cf.map(p => degree(p, cf[0])).join(' '));
			console.log('  counterpoint:   ' + solved.map(s => degree(s.pitch, cf[0]) + (s.tiedToNext ? '~' : '')).join(' '));
		}
		stats.attemptsToSuccess.push(attempt);
	}
	if (ok) stats.phrasesOk++;
	stats.ms.push(performance.now() - started);
}

const median = (v: number[]) => v.length ? [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)] : null;
const sorted = <K>(map: Map<K, number>) => [...map].sort((a, b) => b[1] - a[1]);
console.log(`\n${keyName} ${mode}, species ${species}, ${bars} bars of ${meter} (cantus of ${cfLength} notes), ${seeds} seeds, node budget ${budget}`);
console.log(`phrases written: ${stats.phrasesOk}/${stats.phrases}`);
console.log(`attempts: ${stats.attempts}  solved+valid: ${stats.solved - stats.invalid}  solved but rejected by validator: ${stats.invalid}  proved unsolvable: ${stats.exhausted}  hit node budget: ${stats.budget}  cantus search failed: ${stats.cantusFailed}`);
console.log(`per-attempt success: ${(100 * (stats.solved - stats.invalid) / stats.attempts).toFixed(1)}%`);
console.log(`nodes (median): solved ${median(stats.nodes.solved)}  proved unsolvable ${median(stats.nodes.exhausted)} (max ${Math.max(0, ...stats.nodes.exhausted)})`);
console.log(`attempts needed when a phrase was written: median ${median(stats.attemptsToSuccess)} max ${Math.max(0, ...stats.attemptsToSuccess)}; first cantus worked: ${stats.firstAttemptOk}/${stats.phrases}`);
console.log(`ms per phrase: median ${median(stats.ms)?.toFixed(1)} max ${Math.max(...stats.ms).toFixed(0)}`);
if (stats.breaks.length) {
	console.log(`fourth species: ${stats.breaks.filter(b => b === 0).length}/${stats.breaks.length} phrases have no broken tie; broken ties per phrase median ${median(stats.breaks)} max ${Math.max(...stats.breaks)}; share of interior downbeats median ${(100 * median(stats.breakShare)!).toFixed(0)}% max ${(100 * Math.max(...stats.breakShare)).toFixed(0)}%; longest run ${Math.max(...stats.breakRun)}`);
}
if (stats.violations.size) console.log('validator rejections by rule: ' + sorted(stats.violations).map(([k, v]) => `${k}=${v}`).join(' '));
console.log('deepest cantus note reached in unsolved attempts, counted from the END (0 = final note): ' + sorted(stats.deepestFromEnd).slice(0, 8).map(([k, v]) => `${k}:${v}`).join(' '));
console.log('same, counted from the START: ' + sorted(stats.deepestFromStart).slice(0, 8).map(([k, v]) => `${k}:${v}`).join(' '));
console.log('cantus degrees around the blocking note (two before, [blocked], one after):');
for (const [k, v] of sorted(stats.blockPattern).slice(0, 15)) console.log(`  ${String(v).padStart(5)}  ${k}`);
