import { describe, test, expect } from 'bun:test';
import { chooseOutputPath } from '../../src/helper-functions.js';

describe('Helper Functions', () => {
	test.each(['score', 'abc', 'score.txt'])('chooseOutputPath gives %s exactly one .txt suffix', async name => {
		const free = `/nonexistent-lilypoint-directory/${name}`;
		expect(await chooseOutputPath(free)).toBe(free.replace(/\.txt$/, '') + '.txt');
	});
});
