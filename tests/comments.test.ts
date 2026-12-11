import { describe, expect, test } from 'bun:test';
import { BASELINE_PATH, FAILURE, ROOT, counts } from './helpers/comments';

type Baseline = Record<string, number>;

const baseline: Baseline = await Bun.file(BASELINE_PATH).json();

function committedBaseline(): Baseline | undefined {
	for (const ref of ['origin/main', 'main']) {
		const shown = Bun.spawnSync(['git', 'show', `${ref}:tests/comment-baseline.json`], { cwd: ROOT });
		if (shown.exitCode === 0) return JSON.parse(shown.stdout.toString());
	}
	return undefined;
}

describe('comment ratchet', () => {
	const found = counts();

	test('no file has more comment lines than tests/comment-baseline.json allows', () => {
		const failures = Object.entries(found)
			.filter(([path, lines]) => lines > (baseline[path] ?? 0))
			.map(
				([path, lines]) =>
					`${path}: ${lines} comment line(s), baseline allows ${baseline[path] ?? 0}.\n${FAILURE}`,
			);
		if (failures.length) throw new Error(failures.join('\n\n'));
	});

	test('the baseline records the current counts', () => {
		const slack = Object.entries(baseline)
			.filter(([path, allowed]) => (found[path] ?? 0) < allowed)
			.map(([path, allowed]) => `${path}: baseline ${allowed}, now ${found[path] ?? 0}`);
		if (slack.length) throw new Error(`Lower these entries in tests/comment-baseline.json:\n${slack.join('\n')}`);
	});

	const previous = committedBaseline();
	test.skipIf(!previous)('the baseline only goes down', () => {
		const raised = Object.entries(baseline)
			.filter(([path, allowed]) => allowed > (previous?.[path] ?? 0))
			.map(([path, allowed]) => `${path}: main allows ${previous?.[path] ?? 0}, this tree allows ${allowed}`);
		expect(raised, `tests/comment-baseline.json may only go down. ${FAILURE}`).toEqual([]);
	});
});
