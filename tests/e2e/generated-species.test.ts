/**
 * End-to-end tests for generated counterpoint: every phrase the generator
 * produces must pass the same calibrated validators that the known-correct
 * examples (tests/e2e/known-examples.test.ts) pass.
 *
 * No pass-rate thresholds: generation is seeded and every seed must produce
 * valid counterpoint. If a seed fails, the generator is wrong.
 */

import { describe, test, expect } from 'bun:test';
import { WritePhrase } from '../../src/write-phrase.js';
import {
	FirstSpeciesValidator,
	SecondSpeciesValidator,
	ThirdSpeciesValidator,
	FourthSpeciesValidator,
	FifthSpeciesValidator,
	SpeciesValidator,
} from '../../src/validation/species-validator.js';

const VALIDATORS: Record<number, () => SpeciesValidator> = {
	1: () => new FirstSpeciesValidator(),
	2: () => new SecondSpeciesValidator(),
	3: () => new ThirdSpeciesValidator(),
	4: () => new FourthSpeciesValidator(),
	5: () => new FifthSpeciesValidator(),
};

const SPECIES_NAMES: Record<number, string> = {
	1: 'first (1:1)',
	2: 'second (2:1)',
	3: 'third (4:1)',
	4: 'fourth (syncopated)',
	5: 'fifth (florid)',
};

const SEEDS = [1, 2, 3, 42, 12345, 99999, 314159, 271828];
const KEYS = ['C', 'D', 'Eb', 'F', 'G', 'A', 'Bb'];

function generate(species: number, seed: number, key: string, mode: string, measures: number) {
	WritePhrase.setSeed(seed);
	const writePhrase = new WritePhrase(key, measures, species, '4/4');
	writePhrase.setMode(mode);
	writePhrase.writeThePhrase();
	return writePhrase.getPhrase();
}

for (let species = 1; species <= 5; species++) {
	describe(`generated ${SPECIES_NAMES[species]} species counterpoint`, () => {
		test.each(SEEDS)('C major, 4 measures, seed %i', seed => {
			const phrase = generate(species, seed, 'C', 'major', 4);
			const validator = VALIDATORS[species]();
			const violations = validator.validatePhrase(phrase);
			if (violations.length > 0) {
				throw new Error(validator.getSummary(phrase));
			}
			expect(violations).toEqual([]);
		});

		test.each(KEYS)('key %s major, seed 7', key => {
			const phrase = generate(species, 7, key, 'major', 4);
			const validator = VALIDATORS[species]();
			const violations = validator.validatePhrase(phrase);
			if (violations.length > 0) {
				throw new Error(validator.getSummary(phrase));
			}
			expect(violations).toEqual([]);
		});

		test.each(['A', 'D', 'E'])('key %s minor, seed 11', key => {
			const phrase = generate(species, 11, key, 'minor', 4);
			const validator = VALIDATORS[species]();
			const violations = validator.validatePhrase(phrase);
			if (violations.length > 0) {
				throw new Error(validator.getSummary(phrase));
			}
			expect(violations).toEqual([]);
		});

		test.each([2, 6, 8])('%i measures, C major, seed 13', measures => {
			const phrase = generate(species, 13, 'C', 'major', measures);
			const validator = VALIDATORS[species]();
			const violations = validator.validatePhrase(phrase);
			if (violations.length > 0) {
				throw new Error(validator.getSummary(phrase));
			}
			expect(violations).toEqual([]);
		});
	});
}

describe('long fourth species, the settings that used to fail or crawl', () => {
	const writeIn = (key: string, mode: string, measures: number, time: string, seed: number) => {
		const writer = new WritePhrase(key, measures, 4, time);
		writer.setMode(mode);
		writer.setSeed(seed);
		const start = performance.now();
		writer.writeThePhrase();
		return { phrase: writer.getPhrase(), ms: performance.now() - start };
	};
	const settings: [string, string, number, string][] = [
		['D', 'minor', 12, '4/4'], ['D', 'minor', 16, '4/4'], ['A', 'minor', 12, '4/4'], ['A', 'minor', 16, '4/4'],
		['F#', 'minor', 8, '6/8'], ['F#', 'minor', 12, '6/8'], ['F#', 'minor', 16, '6/8'], ['C', 'major', 16, '6/8'],
	];
	test.each(settings)('%s %s, %i bars of %s, is written on the first seed and passes the student validator', (key, mode, measures, time) => {
		for (const seed of [1, 2, 3]) {
			const { phrase } = writeIn(key, mode, measures, time, seed);
			const validator = new FourthSpeciesValidator('student');
			if (validator.validatePhrase(phrase).length) throw new Error(validator.getSummary(phrase));
		}
	});

	test('the slowest setting stays far from exponential search time', () => {
		for (const seed of [4, 5, 6, 7, 8]) {
			expect(writeIn('F#', 'minor', 16, '6/8', seed).ms).toBeLessThan(5000);
		}
	});
});
