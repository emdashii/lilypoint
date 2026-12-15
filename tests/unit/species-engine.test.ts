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
