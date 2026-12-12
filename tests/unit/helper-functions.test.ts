import { describe, test, expect } from 'bun:test';
import { chooseOutputPath, getSuffix } from '../../src/helper-functions.js';

describe('Helper Functions', () => {
	test.each(['score', 'abc', 'score.txt'])('chooseOutputPath gives %s exactly one .txt suffix', async name => {
		const free = `/nonexistent-lilypoint-directory/${name}`;
		expect(await chooseOutputPath(free)).toBe(free.replace(/\.txt$/, '') + '.txt');
	});

	describe('getSuffix', () => {
		test('should return correct octave suffixes for LilyPond notation', () => {
			expect(getSuffix(0)).toBe(',,,');
			expect(getSuffix(1)).toBe(',,');
			expect(getSuffix(2)).toBe(',');
			expect(getSuffix(3)).toBe('');
			expect(getSuffix(4)).toBe("'");
			expect(getSuffix(5)).toBe("''");
			expect(getSuffix(6)).toBe("'''");
			expect(getSuffix(7)).toBe("''''");
			expect(getSuffix(8)).toBe("'''''");
		});

		test('should throw error for invalid octave numbers', () => {
			expect(() => getSuffix(-1)).toThrow('Error could not get proper suffix');
			expect(() => getSuffix(9)).toThrow('Error could not get proper suffix');
			expect(() => getSuffix(100)).toThrow('Error could not get proper suffix');
		});

	});

});
