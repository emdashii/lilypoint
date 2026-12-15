/**
 * Negative tests for the species validators: deliberately broken counterpoint
 * must be flagged. (The positive direction — known-correct examples pass — is
 * covered by tests/e2e/known-examples.test.ts.)
 */

import { describe, test, expect } from 'bun:test';
import { parseMusicBlock } from '../helpers/ly-parser.js';
import {
	FirstSpeciesValidator,
	SecondSpeciesValidator,
	ThirdSpeciesValidator,
	FourthSpeciesValidator,
	FifthSpeciesValidator,
} from '../../src/validation/species-validator.js';
import { SpeciesInput } from '../../src/validation/species-rules.js';

function input(species: number, cf: string, cp: string): SpeciesInput {
	return {
		cf: parseMusicBlock(cf),
		cp: parseMusicBlock(cp),
		cfPosition: 'lower',
		species,
	};
}

function rulesFlagged(violations: { rule: string }[]): string[] {
	return [...new Set(violations.map(v => v.rule))];
}

for (const [species, validator, opening] of [
	[3, new ThirdSpeciesValidator(), "g'4 a'4 g'4 e'4"],
	[5, new FifthSpeciesValidator(), "g'2 a'4 g'4"],
] satisfies [number, ThirdSpeciesValidator | FifthSpeciesValidator, string][]) {
	describe(`Species ${species} dissonance treatment`, () => {
		const cf = "c'1 d'1 c'1";
		test('allows a weak passing dissonance but rejects a fresh downbeat dissonance', () => {
			const legal = input(species, cf, `${opening} f'4 g'4 a'4 b'4 c''1`);
			const broken = input(species, cf, `${opening} e'4 g'4 a'4 b'4 c''1`);
			expect(validator.validate(legal)).toEqual([]);
			const violations = validator.validate(broken);
			expect(violations.some(v => v.rule === 'dissonanceTreatment' && v.at === 1)).toBe(true);
			expect(rulesFlagged(violations)).not.toContain('structure');
			expect(rulesFlagged(violations)).not.toContain('ratio');
		});

		test('rejects a weak dissonance approached by leap', () => {
			const broken = input(species, cf, `${opening} f'4 e''4 a'4 b'4 c''1`);
			const violations = validator.validate(broken);
			expect(violations.some(v => v.rule === 'dissonanceTreatment' && v.at === 1.25)).toBe(true);
			expect(rulesFlagged(violations)).not.toContain('structure');
			expect(rulesFlagged(violations)).not.toContain('ratio');
		});
	});
}

test('third species rejects 2:1 rhythm even when both voices span the same time', () => {
	const violations = new ThirdSpeciesValidator().validate(input(3,
		"c'1 d'1 c'1", "g'2 e'2 f'2 b'2 c''1"));
	expect(rulesFlagged(violations)).toContain('ratio');
	expect(rulesFlagged(violations)).not.toContain('structure');
});

test('fifth species allows a prepared suspension but requires downward resolution', () => {
	const validator = new FifthSpeciesValidator();
	const legal = input(5, "c'1 d'1 c'1", "g'4 a'4 c''2~ c''2 b'4 b'4 c''1");
	const broken = input(5, "c'1 d'1 c'1", "g'4 a'4 c''2~ c''2 d''4 b'4 c''1");
	expect(validator.validate(legal)).toEqual([]);
	const violations = validator.validate(broken);
	expect(violations.some(v => v.rule === 'dissonanceTreatment' && v.at === 1)).toBe(true);
	expect(rulesFlagged(violations)).not.toContain('structure');
});

describe('FirstSpeciesValidator catches violations', () => {
	const v = new FirstSpeciesValidator();

	test('parallel fifths', () => {
		const result = v.validate(input(1,
			"c'1 d'1 e'1 d'1 c'1",
			"g'1 a'1 g'1 f'1 c''1"));
		expect(rulesFlagged(result)).toContain('noParallelPerfects');
	});

	test('parallel octaves', () => {
		const result = v.validate(input(1,
			"c'1 d'1 e'1 d'1 c'1",
			"c''1 d''1 g'1 f'1 c''1"));
		expect(rulesFlagged(result)).toContain('noParallelPerfects');
	});

	test('dissonant vertical interval', () => {
		const result = v.validate(input(1,
			"c'1 e'1 d'1 c'1",
			"g'1 d''1 f'1 c''1"));
		expect(rulesFlagged(result)).toContain('allConsonant');
	});

	test('pervasive voice crossing', () => {
		const result = v.validate(input(1,
			"c''1 d''1 e''1 d''1 c''1",
			"g'1 a'1 g'1 f'1 c''1"));
		expect(rulesFlagged(result)).toContain('noVoiceCrossing');
	});

	test('crossed final note', () => {
		const result = v.validate(input(1,
			"c'1 d'1 c''1",
			"g'1 a'1 c'1"));
		expect(rulesFlagged(result)).toContain('noVoiceCrossing');
	});

	test('begins on imperfect consonance', () => {
		const result = v.validate(input(1,
			"c'1 d'1 c'1",
			"e'1 f'1 c''1"));
		expect(rulesFlagged(result)).toContain('beginsPerfect');
	});

	test('ends on a fifth instead of unison/octave', () => {
		const result = v.validate(input(1,
			"c'1 d'1 c'1",
			"c''1 a'1 g'1"));
		expect(rulesFlagged(result)).toContain('endsPerfect');
	});

	test('melodic leap larger than an octave', () => {
		const result = v.validate(input(1,
			"c'1 d'1 e'1 c'1",
			"g'1 b''1 g'1 c''1"));
		expect(rulesFlagged(result)).toContain('melodicLeaps');
	});

	test('dissonant melodic leap (tritone)', () => {
		const result = v.validate(input(1,
			"c'1 d'1 e'1 c'1",
			"g'1 cis''1 g'1 c''1"));
		expect(rulesFlagged(result)).toContain('melodicLeaps');
	});

	test('mid-phrase unison', () => {
		const result = v.validate(input(1,
			"c'1 d'1 e'1 d'1 c'1",
			"g'1 d'1 g'1 f'1 c''1"));
		expect(rulesFlagged(result)).toContain('noMidPhraseUnison');
	});

	test('wrong ratio (2 notes against one CF note)', () => {
		const result = v.validate(input(1,
			"c'1 d'1 c'1",
			"g'2 a'2 f'1 c''1"));
		expect(rulesFlagged(result)).toContain('ratio');
	});

	test('voices further apart than the calibrated limit (20 semitones)', () => {
		const result = v.validate(input(1,
			"c'1 d'1 c'1",
			"c'''1 b''1 c'''1"));
		expect(rulesFlagged(result)).toContain('spacing');
	});

	test('final note approached by leap', () => {
		const result = v.validate(input(1,
			"c'1 d'1 c'1",
			"g'1 f'1 c''1"));
		expect(rulesFlagged(result)).toContain('finalApproachByStep');
	});
});

describe('SecondSpeciesValidator catches violations', () => {
	const v = new SecondSpeciesValidator();

	test('dissonance on the downbeat', () => {
		const result = v.validate(input(2,
			"c'1 d'1 c'1",
			"r2 g'2 g'2 a'2 c''1"));
		expect(rulesFlagged(result)).toContain('dissonanceTreatment');
	});

	test('weak-beat dissonance left by leap (not passing)', () => {
		const result = v.validate(input(2,
			"c'1 d'1 c'1",
			"g'2 b'2 f'2 d''2 c''1"));
		expect(rulesFlagged(result)).toContain('dissonanceTreatment');
	});

	test('note-to-note parallel fifths across the barline', () => {
		const result = v.validate(input(2,
			"c'1 d'1 c'1",
			"e'2 g'2 a'2 b'2 c''1"));
		expect(rulesFlagged(result)).toContain('noParallelPerfects');
	});

	test('wrong ratio (whole notes in counterpoint)', () => {
		const result = v.validate(input(2,
			"c'1 d'1 c'1",
			"g'1 f'1 c''1"));
		expect(rulesFlagged(result)).toContain('ratio');
	});
});

describe('FourthSpeciesValidator catches violations', () => {
	const v = new FourthSpeciesValidator();

	test('strong-beat dissonance not prepared by tie (not a suspension)', () => {
		const result = v.validate(input(4,
			"c'1 d'1 c'1",
			"r2 g'2 e'2 a'2 c''1"));
		expect(rulesFlagged(result)).toContain('dissonanceTreatment');
	});

	test('suspension resolving upward is flagged', () => {
		const result = v.validate(input(4,
			"c'1 a'1 c''1",
			"r2 g'2~ g'2 a'2 c''1"));
		expect(rulesFlagged(result)).toContain('dissonanceTreatment');
	});
});

describe('student fourth species: broken ties', () => {
	const v = new FourthSpeciesValidator('student');
	const cf = "d'1 e'1 d'1 e'1 f'1 g'1 f'1 e'1 d'1";
	const check = (cp: string) => v.validate(input(4, cf, cp)).filter(x => x.rule === 'syncopation').map(x => x.detail);

	test('one broken tie within the cap of one per eight cantus notes passes every rule', () => {
		expect(v.validate(input(4, cf, "r2 d''2~ d''2 c''2~ c''2 bes'2 c''2 g''2~ g''2 f''2~ f''2 e''2~ e''2 d''2~ d''2 cis''2 d''1"))).toEqual([]);
	});

	test('more broken ties than the cap fail', () => {
		expect(check("r2 d''2~ d''2 c''2~ c''2 bes'2 c''2 g''2~ g''2 f''2 d''2 e''2~ e''2 d''2~ d''2 cis''2 d''1")).toEqual([expect.stringMatching(/at most 1 broken tie/)]);
	});

	test('two broken ties in a row fail', () => {
		expect(check("r2 d''2~ d''2 c''2 bes'2 a'2 c''2 g''2~ g''2 f''2~ f''2 e''2~ e''2 d''2~ d''2 cis''2 d''1")).toContainEqual(expect.stringMatching(/two broken ties in a row/));
	});

	test('the downbeat before the cadence and the cadence itself stay tied', () => {
		expect(check("r2 d''2~ d''2 c''2~ c''2 bes'2 c''2 g''2~ g''2 f''2~ f''2 e''2 f''2 d''2~ d''2 cis''2 d''1")).toEqual([expect.stringMatching(/held into the cadence/)]);
		expect(check("r2 d''2~ d''2 c''2~ c''2 bes'2 c''2 g''2~ g''2 f''2~ f''2 e''2~ e''2 d''2 e''2 cis''2 d''1")).toContainEqual(expect.stringMatching(/held into the cadence/));
	});

	test('re-attacking the held pitch is a missing tie, not a break', () => {
		expect(check("r2 d''2~ d''2 c''2~ c''2 bes'2 c''2 g''2 g''2 f''2~ f''2 e''2~ e''2 d''2~ d''2 cis''2 d''1")).toEqual([expect.stringMatching(/missing tie/)]);
	});

	test('the note after a broken tie does not outline a tritone or seventh with the note before it', () => {
		expect(check("r2 d''2~ d''2 c''2~ c''2 bes'2 c''2 e''2~ e''2 d''2~ d''2 e''2~ e''2 d''2~ d''2 cis''2 d''1")).toEqual([expect.stringMatching(/outline a tritone/)]);
	});

	test('a line with no ties at all fails', () => {
		expect(check("r2 d''2 d''2 c''2 c''2 bes'2 c''2 g''2 g''2 f''2 f''2 e''2 e''2 d''2 d''2 cis''2 d''1").length).toBeGreaterThan(1);
	});
});
