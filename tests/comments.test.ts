import { describe, expect, test } from 'bun:test';
import { FAILURE, comments, counts, sourceFiles } from './helpers/comments';

test('no source file has a comment', () => {
	expect(sourceFiles().length).toBeGreaterThan(0);
	const failures = Object.entries(counts()).map(([path, lines]) => `${path}: ${lines} comment line(s).\n${FAILURE}`);
	if (failures.length) throw new Error(failures.join('\n\n'));
});

describe('comments in HTML', () => {
	test.each([
		['<script>const a = 1; // note\n</script >', '// note'],
		['<style>p { color: red; } /* note */</style\n>', '/* note */'],
		['<script>const a = "</script-x>"; // note\n</script>', '// note'],
	])('finds the comment up to the end tag a browser would use: %j', (html, comment) => {
		expect(comments('page.html', html).map(({ text }) => text)).toEqual([comment]);
	});
});
