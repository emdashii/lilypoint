import { expect, test } from 'bun:test';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const RUNNER = join(import.meta.dir, '../../src/compare-runner.ts');

function run(seed: number, output: string): string {
	const { exitCode, stdout } = Bun.spawnSync(
		[process.execPath, RUNNER, '--seed', String(seed), '--key', 'C', '--species', '-2', '--measures', '4', '--beats', '4', '--output', output],
		{ stdin: 'ignore' },
	);
	expect(exitCode).toBe(0);
	return stdout.toString();
}

test('a second run replaces the output at the exact path without prompting', async () => {
	const directory = await mkdtemp(join(tmpdir(), 'lilypoint-runner-'));
	try {
		for (const name of ['score.txt', 'score.ly']) {
			const path = join(directory, name);
			run(1, path);
			const first = await readFile(path, 'utf8');
			const stdout = run(2, path);
			const second = await readFile(path, 'utf8');
			expect(second).toContain('topPhraseOne');
			expect(second).not.toBe(first);
			expect(stdout).toBe('');
		}
		expect((await readdir(directory)).sort()).toEqual(['score.ly', 'score.txt']);
	} finally {
		await rm(directory, { recursive: true, force: true });
	}
});
