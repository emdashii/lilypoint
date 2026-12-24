import { readFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import ts from 'typescript';

export const ROOT = resolve(import.meta.dir, '../..');
export const BASELINE_PATH = join(ROOT, 'tests/comment-baseline.json');

const JS = new Set(['.ts', '.js', '.mjs']);
const C_LIKE = new Set(['.cpp', '.h']);
const SUFFIXES = new Set([...JS, ...C_LIKE, '.css', '.html', '.sh']);
const SKIPPED = [/^node_modules\//, /^dist\//];

export const TOOL_DIRECTIVE =
	/^#!|eslint-|@ts-|^\/\/\/ <reference|#(end)?region|istanbul ignore|c8 ignore|v8 ignore|prettier-ignore|biome-ignore|@license|[Cc]opyright|SPDX-License-Identifier/;

export type Comment = { line: number; lines: number; text: string; tool: boolean; doc: boolean };

export const FAILURE =
	'Delete the comment instead. If it records a decision a reader could not work out ' +
	'from the code, move it into an ADR in docs/adr/ and delete it here.';

export function sourceFiles(): string[] {
	const listed = Bun.spawnSync(['git', 'ls-files', '--cached', '--others', '--exclude-standard'], {
		cwd: ROOT,
	});
	return listed.stdout
		.toString()
		.split('\n')
		.filter(
			(path) =>
				path &&
				(SUFFIXES.has(extname(path)) || basename(path) === 'Makefile') &&
				!SKIPPED.some((pattern) => pattern.test(path)) &&
				Bun.file(join(ROOT, path)).size > 0,
		)
		.sort();
}

type Range = { pos: number; end: number; doc?: boolean };

function jsRanges(text: string, name: string): Range[] {
	const kind = name.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS;
	const file = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, kind);
	const found = new Map<number, Range>();
	const docs = new Set<number>();
	const add = (ranges: ts.CommentRange[] | undefined) => {
		for (const range of ranges ?? []) found.set(range.pos, range);
	};
	const visit = (node: ts.Node) => {
		for (const doc of ts.getJSDocCommentsAndTags(node)) if (ts.isJSDoc(doc)) docs.add(doc.pos);
		add(ts.getLeadingCommentRanges(text, node.getFullStart()));
		add(ts.getTrailingCommentRanges(text, node.getEnd()));
		for (const child of node.getChildren(file)) visit(child);
	};
	visit(file);
	return [...found.values()].map((range) => ({ ...range, doc: docs.has(range.pos) }));
}

function blank(text: string, pattern: RegExp): string {
	return text.replace(pattern, (match) => match.replace(/[^\n]/g, ' '));
}

function cssRanges(text: string): Range[] {
	const scan = blank(text, /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g);
	return [...scan.matchAll(/\/\*[\s\S]*?\*\//g)].map((m) => ({ pos: m.index, end: m.index + m[0].length }));
}

function cRanges(text: string): Range[] {
	const scan = blank(text, /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g);
	return [...scan.matchAll(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g)].map((m) => ({
		pos: m.index,
		end: m.index + m[0].length,
	}));
}

function hashRanges(text: string): Range[] {
	const scan = blank(text, /'[^'\n]*'|"(?:\\.|[^"\\\n])*"/g);
	return [...scan.matchAll(/(?:^|(?<=\s))#[^\n]*/gm)].map((m) => ({ pos: m.index, end: m.index + m[0].length }));
}

function htmlRanges(text: string, name: string): Range[] {
	const ranges: Range[] = [];
	const embedded = /(<script\b[^>]*>)([\s\S]*?)<\/script(?:[\s\/][^>]*)?>|(<style\b[^>]*>)([\s\S]*?)<\/style(?:[\s\/][^>]*)?>/gi;
	let markup = text;
	for (const match of text.matchAll(embedded)) {
		const open = match[1] ?? match[3] ?? '';
		const body = match[2] ?? match[4] ?? '';
		const start = match.index + open.length;
		const inner = match[1] ? jsRanges(body, `${name}.js`) : cssRanges(body);
		for (const range of inner) ranges.push({ ...range, pos: start + range.pos, end: start + range.end });
		markup = markup.slice(0, start) + body.replace(/[^\n]/g, ' ') + markup.slice(start + body.length);
	}
	for (const match of markup.matchAll(/<!--[\s\S]*?-->/g)) {
		ranges.push({ pos: match.index, end: match.index + match[0].length });
	}
	return ranges;
}

function ranges(path: string, text: string): Range[] {
	const suffix = extname(path);
	if (JS.has(suffix)) return jsRanges(text, path);
	if (C_LIKE.has(suffix)) return cRanges(text);
	if (suffix === '.css') return cssRanges(text);
	if (suffix === '.html') return htmlRanges(text, path);
	return hashRanges(text);
}

export function comments(path: string, text: string): Comment[] {
	return ranges(path, text)
		.sort((a, b) => a.pos - b.pos)
		.map(({ pos, end, doc }) => {
			const body = text.slice(pos, end);
			return {
				line: text.slice(0, pos).split('\n').length,
				lines: body.split('\n').length,
				text: body,
				tool: TOOL_DIRECTIVE.test(body.trim()),
				doc: doc ?? false,
			};
		});
}

export function counts(): Record<string, number> {
	const found: Record<string, number> = {};
	for (const path of sourceFiles()) {
		const lines = comments(path, readFileSync(join(ROOT, path), 'utf8'))
			.filter((comment) => !comment.tool && !comment.doc)
			.reduce((sum, comment) => sum + comment.lines, 0);
		if (lines) found[path] = lines;
	}
	return found;
}

if (import.meta.main) {
	for (const path of sourceFiles()) {
		for (const comment of comments(path, readFileSync(join(ROOT, path), 'utf8'))) {
			const kind = comment.tool ? 'tool' : comment.doc ? 'doc' : 'comment';
			console.log(`${path}:${comment.line}\t${kind}\t${comment.lines}\t${JSON.stringify(comment.text)}`);
		}
	}
}
