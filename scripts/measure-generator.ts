import { writeFileSync, appendFileSync, existsSync, readFileSync } from 'node:fs';
import { WritePhrase } from '../src/write-phrase.js';

const HELP = `Measure how often and how fast the generator writes a phrase, for every
setting the UI offers (public/proto/shared/core.js and writing-room.js).

  bun scripts/measure-generator.ts                      whole grid, seeds 1..10
  bun scripts/measure-generator.ts --seeds 20 --species 4 --modes minor
  bun scripts/measure-generator.ts --keys D,A,F# --meters 4/4,6/8 --bars 12,16
  bun scripts/measure-generator.ts --out run.jsonl      one JSON line per setting, appended as it finishes
  bun scripts/measure-generator.ts --out run.jsonl --resume   keep the lines in the file, measure only what is missing
  bun scripts/measure-generator.ts --summary run.jsonl  print the tables for an existing file, measure nothing

first = one WritePhrase call succeeds, which is what a ?p= link does.
write = the seed or one of the next five succeeds, which is what generatePhrase()
        in public/proto/shared/studio.js does. Seeds past N run only when scoring
        that window needs them.
Columns: cantus, unsolv, invalid, error count first-seed failures by cause.
Times are milliseconds. One process, no workers.`;

const UI = {
	species: [1, 2, 3, 4, 5],
	keys: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
	modes: ['major', 'minor'],
	meters: ['2/4', '3/4', '4/4', '6/8'],
	bars: [2, 4, 8, 12, 16],
};
const WRITE_WINDOW = 6;

function arg(name: string): string | undefined {
	const i = process.argv.indexOf(`--${name}`);
	return i >= 0 ? process.argv[i + 1] : undefined;
}
const list = <T>(name: string, fallback: T[], parse: (s: string) => T): T[] =>
	arg(name) ? arg(name)!.split(',').map(parse) : fallback;

const seeds = Number(arg('seeds') ?? 10);
const firstSeed = Number(arg('first-seed') ?? 1);
const out = arg('out');
const resume = process.argv.includes('--resume');
const summaryOnly = arg('summary');
const grid = {
	species: list('species', UI.species, Number),
	keys: list('keys', UI.keys, String),
	modes: list('modes', UI.modes, String),
	meters: list('meters', UI.meters, String),
	bars: list('bars', UI.bars, Number),
};

export type Outcome = 'ok' | 'cantus' | 'unsolvable' | 'invalid' | 'error';
export function classify(error: unknown): Outcome {
	const message = error instanceof Error ? error.message : String(error);
	if (/Cantus firmus search exhausted/.test(message)) return 'cantus';
	if (/No valid .* counterpoint found/.test(message)) return 'unsolvable';
	if (/Generated score failed validation/.test(message)) return 'invalid';
	return 'error';
}

export function tryOnce(species: number, key: string, mode: string, meter: string, bars: number, seed: number): { outcome: Outcome; ms: number; message?: string } {
	const start = performance.now();
	try {
		const writer = new WritePhrase(key, bars, species, meter);
		writer.setMode(mode);
		writer.setSeed(seed);
		writer.writeThePhrase();
		return { outcome: 'ok', ms: performance.now() - start };
	} catch (error) {
		return { outcome: classify(error), ms: performance.now() - start, message: error instanceof Error ? error.message.slice(0, 200) : String(error) };
	}
}

interface Row {
	species: number; key: string; mode: string; meter: string; bars: number; cfNotes: number;
	seeds: number; firstSeedOk: number; writeOk: number;
	outcomes: Record<Outcome, number>;
	okMsMedian: number | null; okMsMax: number | null; failMsMedian: number | null; failMsMax: number | null;
	writeMsMedian: number; writeMsMax: number;
	sampleError?: string;
}

const median = (values: number[]): number | null => {
	if (!values.length) return null;
	const sorted = [...values].sort((a, b) => a - b);
	return sorted[Math.floor(sorted.length / 2)];
};
const round = (n: number | null): number | null => n === null ? null : Math.round(n * 10) / 10;

if (import.meta.main && process.argv.includes('--help')) {
	console.log(HELP);
} else if (import.meta.main) {
	const rows: Row[] = [];
	const idOf = (r: { species: number; key: string; mode: string; meter: string; bars: number }) => [r.species, r.key, r.mode, r.meter, r.bars].join('|');
	const source = summaryOnly ?? (resume ? out : undefined);
	if (source && existsSync(source)) {
		for (const line of readFileSync(source, 'utf8').split('\n')) if (line.trim()) rows.push(JSON.parse(line));
	} else if (out && !summaryOnly) {
		writeFileSync(out, '');
	}
	const done = new Set(rows.map(idOf));
	const started = performance.now();
	if (!summaryOnly) for (const species of grid.species) for (const mode of grid.modes) for (const meter of grid.meters) for (const bars of grid.bars) for (const key of grid.keys) {
		if (done.has(idOf({ species, key, mode, meter, bars }))) continue;
		const cache: ReturnType<typeof tryOnce>[] = [];
		const result = (i: number) => cache[i] ??= tryOnce(species, key, mode, meter, bars, firstSeed + i);
		const scored = Array.from({ length: seeds }, (_, i) => result(i));
		const outcomes: Record<Outcome, number> = { ok: 0, cantus: 0, unsolvable: 0, invalid: 0, error: 0 };
		for (const r of scored) outcomes[r.outcome]++;
		const writeMs: number[] = [];
		let writeOk = 0;
		for (let i = 0; i < seeds; i++) {
			let ms = 0, ok = false;
			for (let j = i; j < i + WRITE_WINDOW; j++) { const r = result(j); ms += r.ms; if (r.outcome === 'ok') { ok = true; break; } }
			writeMs.push(ms);
			if (ok) writeOk++;
		}
		const okMs = scored.filter(r => r.outcome === 'ok').map(r => r.ms);
		const failMs = scored.filter(r => r.outcome !== 'ok').map(r => r.ms);
		const row: Row = {
			species, key, mode, meter, bars, cfNotes: bars * Number(meter.split('/')[0]),
			seeds, firstSeedOk: outcomes.ok, writeOk, outcomes,
			okMsMedian: round(median(okMs)), okMsMax: round(okMs.length ? Math.max(...okMs) : null),
			failMsMedian: round(median(failMs)), failMsMax: round(failMs.length ? Math.max(...failMs) : null),
			writeMsMedian: round(median(writeMs))!, writeMsMax: round(Math.max(...writeMs))!,
			sampleError: scored.find(r => r.outcome !== 'ok')?.message,
		};
		rows.push(row);
		if (out) appendFileSync(out, JSON.stringify(row) + '\n');
	}

	const pct = (n: number, d: number) => !d ? '-' : n === d ? '100%' : `${(100 * n / d).toFixed(1)}%`;
	const group = (label: string, keyOf: (r: Row) => string) => {
		const groups = new Map<string, Row[]>();
		for (const r of rows) groups.set(keyOf(r), [...(groups.get(keyOf(r)) ?? []), r]);
		console.log(`\n## ${label}`);
		console.log('group                            runs  first  write  cantus unsolv invalid error  okMed  okMax failMed failMax writeMax');
		for (const [name, members] of groups) {
			const total = members.reduce((n, r) => n + r.seeds, 0);
			const sum = (f: (r: Row) => number) => members.reduce((n, r) => n + f(r), 0);
			const max = (f: (r: Row) => number | null) => Math.max(0, ...members.map(r => f(r) ?? 0));
			const med = (f: (r: Row) => number | null) => median(members.map(f).filter((v): v is number => v !== null)) ?? 0;
			console.log([
				name.padEnd(30), String(total).padStart(6), pct(sum(r => r.firstSeedOk), total).padStart(6), pct(sum(r => r.writeOk), total).padStart(6),
				String(sum(r => r.outcomes.cantus)).padStart(7), String(sum(r => r.outcomes.unsolvable)).padStart(6),
				String(sum(r => r.outcomes.invalid)).padStart(7), String(sum(r => r.outcomes.error)).padStart(5),
				med(r => r.okMsMedian).toFixed(1).padStart(6), max(r => r.okMsMax).toFixed(0).padStart(6),
				med(r => r.failMsMedian).toFixed(0).padStart(7), max(r => r.failMsMax).toFixed(0).padStart(7), max(r => r.writeMsMax).toFixed(0).padStart(8),
			].join(' '));
		}
	};
	const seedCounts = [...new Set(rows.map(r => r.seeds))].sort((a, b) => a - b).join(' or ');
	console.log(`# Generator measurement: ${rows.length} settings x ${seedCounts} seeds${summaryOnly ? '' : `, ${((performance.now() - started) / 1000).toFixed(0)} s`}`);
	console.log('first = one WritePhrase call succeeds; write = the seed or one of the next five succeeds. Times in ms.');
	group('By species and mode', r => `species ${r.species} ${r.mode}`);
	group('By species, mode and cantus length (bars x beats)', r => `sp${r.species} ${r.mode.padEnd(5)} cf=${String(r.cfNotes).padStart(2)}`);
	group('By species, mode, meter and bars', r => `sp${r.species} ${r.mode.padEnd(5)} ${r.meter} ${String(r.bars).padStart(2)} bars`);
	group('By key and mode', r => `${r.key.padEnd(2)} ${r.mode}`);
	const worst = rows.filter(r => r.writeOk < r.seeds).sort((a, b) => a.writeOk / a.seeds - b.writeOk / b.seeds);
	console.log(`\n## Settings where Write fails at least once: ${worst.length} of ${rows.length}`);
}
