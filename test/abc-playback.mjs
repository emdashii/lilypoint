import assert from 'node:assert/strict';
import ABCJS from 'abcjs';
import { generatePhrase, abc } from '../dist/proto/shared/studio.js';
import { toPlaybackNotes } from '../dist/proto/shared/notation.js';
import { KEYS, MODES, TICKS_PER_WHOLE } from '../dist/proto/shared/core.js';
import { readFileSync } from 'node:fs';

const tested = JSON.parse(readFileSync(new URL('../node_modules/abcjs/package.json', import.meta.url))).version;
for (const page of ['index.html', 'practice.html']) {
	const loaded = readFileSync(new URL(`../public/${page}`, import.meta.url), 'utf8').match(/abcjs@([\d.]+)/)[1];
	assert.equal(loaded, tested, `${page} loads the abcjs version this test plays`);
}

const played = results => ABCJS.parseOnly(abc(results))[0].setUpAudio({}).tracks
	.flatMap((track, voice) => track.filter(ev => ev.cmd === 'note')
		.map(ev => ({ voice, pitch: ev.pitch, start: ev.start, duration: +ev.duration.toFixed(6) })));
const generated = results => toPlaybackNotes(results).notes
	.map(n => ({ voice: n.voice === 'upper' ? 0 : 1, pitch: n.midi, start: n.startTicks / TICKS_PER_WHOLE, duration: +(n.ticks / TICKS_PER_WHOLE).toFixed(6) }));
const order = notes => notes.sort((a, b) => a.voice - b.voice || a.start - b.start || a.pitch - b.pitch);

const failures = [];
for (const key of KEYS) for (const mode of MODES) for (const species of [1, 2, 3, 4, 5]) {
	const result = generatePhrase({ key, mode, species, measures: 4, time: '4/4', seed: 1, tempo: 80 });
	const actual = order(played([result])), expected = order(generated([result]));
	const wrong = expected.filter((note, i) => JSON.stringify(note) !== JSON.stringify(actual[i])).length + Math.abs(actual.length - expected.length);
	if (wrong) failures.push(`${key} ${mode} species ${species}: ${wrong} of ${expected.length} notes differ`);
}
assert.deepEqual(failures, [], 'abcjs playback must sound the generated notes in every key and mode');

const sheet = [['Db', 'minor'], ['C', 'major'], ['Db', 'minor'], ['Ab', 'minor']]
	.map(([key, mode], i) => generatePhrase({ key, mode, species: 1 + i, measures: 2, time: '4/4', seed: 7, tempo: 80 }));
assert.deepEqual(order(played(sheet)), order(generated(sheet)), 'mid-sheet key changes keep playback pitches');
console.log('abcjs playback matches generated pitches and rhythm for all 24 keys and modes.');
