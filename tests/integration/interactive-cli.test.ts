import { expect, test } from 'bun:test';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CLI = join(import.meta.dir, '../../src/main.ts');
const CONVERSATION = [
	['number of phrases', '1'],
	['key you want', 'G'],
	['Enter species', '1'],
	['how many measures', '2'],
	['time signature', '4/4'],
	['output filename', 'taken'],
	['composer', 'Me'],
	['title', 'My title'],
	['different filename', 'free'],
];

test('the interactive program keeps an existing file and writes the score under the new name', async () => {
	const directory = await mkdtemp(join(tmpdir(), 'lilypoint-cli-'));
	try {
		await writeFile(join(directory, 'taken.txt'), 'keep me');
		const program = Bun.spawn([process.execPath, CLI], { cwd: directory, stdin: 'pipe', stdout: 'pipe' });
		const decoder = new TextDecoder();
		const remaining = [...CONVERSATION];
		let unanswered = '';
		for await (const chunk of program.stdout) {
			unanswered += decoder.decode(chunk, { stream: true });
			if (remaining.length && unanswered.includes(remaining[0][0]) && unanswered.endsWith(': ')) {
				program.stdin.write(remaining.shift()![1] + '\n');
				program.stdin.flush();
				unanswered = '';
			}
		}
		expect(await program.exited).toBe(0);
		expect(remaining).toEqual([]);
		expect((await readdir(directory)).sort()).toEqual(['free.txt', 'taken.txt']);
		expect(await readFile(join(directory, 'taken.txt'), 'utf8')).toBe('keep me');
		const score = await readFile(join(directory, 'free.txt'), 'utf8');
		expect(score).toContain('title = "My title"\ncomposer = "Me"');
		expect(score).toContain('topPhraseOne');
	} finally {
		await rm(directory, { recursive: true, force: true });
	}
});
