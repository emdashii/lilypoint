import { test, expect } from 'bun:test';
import { SpeciesEngine, syncopatedSlots } from '../../src/species-engine';
import { CantusFirmus } from '../../src/cantus-firmus';
import { Key } from '../../src/key';
import { createRandom } from '../../src/random';

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const D4 = 41;

function fourthSpecies(cf: number[], mode: 'major' | 'minor', options: { maxBrokenTies: number; deadEndCache?: boolean; nodeBudget?: number }) {
	const engine = new SpeciesEngine(cf, (mode === 'minor' ? MINOR : MAJOR).map(d => D4 + d), {
		minor: mode === 'minor', student: true, key: new Key('D', mode).getKeyInfo(), random: createRandom(7),
		weakDissonance: 'none', syncopation: { maxBrokenTies: options.maxBrokenTies },
		deadEndCache: options.deadEndCache, nodeBudget: options.nodeBudget,
	});
	return { engine, solved: engine.solve(syncopatedSlots(cf.length)) };
}

const cantus = (mode: 'major' | 'minor', length: number, seed: number) =>
	new CantusFirmus('D', length, mode, createRandom(seed)).generate().map(n => n.getNote());

test('the dead-end cache changes speed only: the same cantus firmi have a fully tied line with it on and off', () => {
	for (const [mode, length] of [['major', 12], ['minor', 12], ['major', 16]] as const) {
		const solvable = (deadEndCache: boolean) => Array.from({ length: 100 }, (_, seed) =>
			fourthSpecies(cantus(mode, length, seed + 1), mode, { maxBrokenTies: 0, deadEndCache, nodeBudget: 5_000_000 }).solved !== null);
		const cached = solvable(true);
		expect(cached).toEqual(solvable(false));
		expect(cached.some(Boolean) && !cached.every(Boolean)).toBe(true);
	}
});

test('a minor cantus that begins 1 2 1 2 needs exactly one broken tie', () => {
	const cf = [41, 43, 41, 43, 44, 43, 41];
	expect(fourthSpecies(cf, 'minor', { maxBrokenTies: 0 }).solved).toBeNull();
	const { engine, solved } = fourthSpecies(cf, 'minor', { maxBrokenTies: 1 });
	expect(solved).not.toBeNull();
	expect(engine.brokenTies).toBe(1);
	const downbeats = solved!.flatMap((note, i) => i % 2 === 1 && i < solved!.length - 1 ? [{ held: solved![i - 1].tiedToNext, pitch: note.pitch, before: solved![i - 1].pitch }] : []);
	expect(downbeats.filter(d => !d.held)).toHaveLength(1);
	expect(downbeats.every(d => d.held || d.pitch !== d.before)).toBe(true);
	expect(downbeats.at(-1)!.held).toBe(true);
});

test('the dead-end cache tells apart states that differ only in the previous weak beat or a broken downbeat', () => {
	const cases: ['major' | 'minor', number[]][] = [
		['major', [41, 43, 41, 45, 41, 43, 41, 43, 45, 43, 46, 41, 43, 41, 43, 41]],
		['minor', [41, 43, 41, 46, 44, 43, 46, 44, 48, 44, 43, 44, 41, 43, 44, 46, 41, 43, 46, 43, 44, 41, 43, 41]],
		['minor', [41, 46, 44, 41, 46, 44, 41, 43, 48, 46, 44, 46, 44, 43, 44, 46, 43, 44, 43, 41, 46, 44, 46, 41, 43, 46, 44, 43, 46, 44, 43, 41]],
	];
	for (const [mode, cf] of cases) {
		const fewest = (deadEndCache: boolean) => {
			const { engine, solved } = fourthSpecies(cf, mode, { maxBrokenTies: Math.floor(cf.length / 8), deadEndCache, nodeBudget: 5_000_000 });
			return solved ? engine.brokenTies : null;
		};
		expect(fewest(true)).toEqual(fewest(false));
	}
});
