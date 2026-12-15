import { WritePhrase } from '../../write-phrase.js';
import { renderLilyPond } from '../../export-to-file.js';
import { spellPitch } from '../../pitch.js';
import { TICKS_PER_WHOLE } from '../../note.js';

export { TICKS_PER_WHOLE };

export const KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
export const MODES = ['major', 'minor'];
export const TIME_SIGS = ['2/4', '3/4', '4/4', '6/8'];
export const SPECIES = [
	{ n: 1, name: 'First species', short: '1st', ratio: '1:1', blurb: 'note against note' },
	{ n: 2, name: 'Second species', short: '2nd', ratio: '2:1', blurb: 'two notes against one' },
	{ n: 3, name: 'Third species', short: '3rd', ratio: '4:1', blurb: 'four notes against one' },
	{ n: 4, name: 'Fourth species', short: '4th', ratio: 'tied', blurb: 'suspensions over the bar' },
	{ n: 5, name: 'Fifth species', short: '5th', ratio: 'florid', blurb: 'mixed rhythms and ties' },
];

export function speciesInfo(n) { return SPECIES.find(s => s.n === Number(n)) || SPECIES[0]; }
export function keyLabel(spec) { return `${spec.key} ${spec.mode}`; }
export function describe(spec) {
	return `${keyLabel(spec)}, ${speciesInfo(spec.species).name.toLowerCase()}, ${spec.measures} bars of ${spec.time}`;
}

export function randomSeed() {
	const buf = new Uint32Array(1);
	crypto.getRandomValues(buf);
	return (buf[0] % 2147483646) + 1;
}

export function defaultSpec(over = {}) {
	return { key: 'C', mode: 'major', species: 1, measures: 4, time: '4/4', seed: randomSeed(), ...over };
}

const SETTING_DEFAULTS = { key: 'C', mode: 'major', species: 1, measures: 4, time: '4/4' };
const SETTING_NAMES = { key: 'key', mode: 'mode', species: 'species', measures: 'number of bars', time: 'meter', seed: 'seed' };
/** Replace settings lilypoint cannot write with defaults. `invalid` names the replaced settings. */
export function checkSpec(spec) {
	const ok = {
		key: KEYS.includes(spec.key), mode: MODES.includes(spec.mode), time: TIME_SIGS.includes(spec.time),
		species: Number.isInteger(spec.species) && spec.species >= 1 && spec.species <= 5,
		measures: Number.isInteger(spec.measures) && spec.measures >= 1 && spec.measures <= 64,
		seed: Number.isSafeInteger(spec.seed),
	};
	const fixed = { ...spec, tempo: normalizeTempo(spec.tempo) }, invalid = [];
	for (const field of Object.keys(ok)) if (!ok[field]) { invalid.push(SETTING_NAMES[field]); fixed[field] = field === 'seed' ? randomSeed() : SETTING_DEFAULTS[field]; }
	return { spec: fixed, invalid };
}

let nextId = 1;

/**
 * Generate one phrase. Returns plain data the renderers understand plus the
 * underlying Phrase instance for the LilyPond exporter.
 */
export function generate(spec) {
	const writer = new WritePhrase(spec.key, Number(spec.measures), Number(spec.species), spec.time);
	writer.setMode(spec.mode);
	writer.setSeed(Number(spec.seed));
	writer.writeThePhrase();
	const phrase = writer.getPhrase();
	const keyInfo = phrase.getKey();
	const [beats, unit] = spec.time.split('/').map(Number);
	const barTicks = beats * TICKS_PER_WHOLE / unit;
	const toEvents = voice => {
		let onset = 0;
		return voice.map(note => {
			const rest = note.isRest();
			const pitch = rest ? null : note.getNote();
			const spelling = rest ? null : (note.getSpelling() ?? spellPitch(pitch, keyInfo));
			const ev = { rest, pitch, midi: rest ? null : pitch + 21, spelling, ticks: note.getDurationTicks(), tied: note.getTied(), onset };
			onset += ev.ticks;
			return ev;
		});
	};
	return {
		id: nextId++,
		spec: { ...spec, measures: Number(spec.measures), species: Number(spec.species), seed: Number(spec.seed) },
		phrase,
		keyInfo,
		beats, unit, barTicks,
		totalTicks: barTicks * Number(spec.measures),
		upper: toEvents(phrase.getUpperVoice()),
		lower: toEvents(phrase.getLowerVoice()),
	};
}

/** Same settings, fresh seed. */
export function reroll(result) { return generate({ ...result.spec, seed: randomSeed() }); }

export async function toLilyPond(results, meta = {}) {
	let output = renderLilyPond(results.map(r => r.phrase), { title: meta.title || 'lilypoint', composer: meta.composer || 'lilypoint' });
	for (const voice of ['top','bottom']) {
		let clefIndex=0;
		output=output.replace(new RegExp('('+voice+'Phrase\\w+\\s*=\\s*\\{ )\\\\clef "treble"','g'),head=>head.replace('"treble"','"'+(results[clefIndex++].spec[voice==='top'?'upperClef':'lowerClef']||'treble')+'"'));
	}
	let index=0;
	output=output.replace(/(topPhrase\w+\s*=\s*\{[^\n]*\n)/g, head=>{
		const current=results[index], previous=results[index-1]; index++;
		return head+(current.spec.tempo!=null && current.spec.tempo!==previous?.spec.tempo ? `\\tempo 4 = ${current.spec.tempo}\n` : '');
	});
	return output;
}

/** Tempo is a whole number from 30 to 200. Blank, zero, or unreadable input means 80. */
export function normalizeTempo(value) {
	const n = Number(value);
	return n ? Math.max(30, Math.min(200, Math.round(n))) : 80;
}
const FIELDS = ['key', 'mode', 'species', 'measures', 'time', 'seed'];
export function encodeSpecs(specs) {
	return specs.map(s => [...FIELDS.map(f => String(s[f])), ...(s.tempo == null ? [] : [String(s.tempo)])].join('.')).join('_').replace(/#/g, 's').replace(/\//g, '-');
}
export function decodeSpecs(text) {
	if (!text) return [];
	return text.split('_').map(part => {
		const v = part.split('.');
		if (v.length === 8 && /^\d+$/.test(v[6]) && /^\d+$/.test(v[7])) v.splice(6, 2, `${v[6]}.${v[7]}`);
		if (v.length !== 6 && v.length !== 7) return null;
		return { key: v[0].replace('s', '#'), mode: v[1], species: Number(v[2]), measures: Number(v[3]), time: v[4].replace('-', '/'), seed: Number(v[5]), ...(v[6] == null ? {} : {tempo:normalizeTempo(v[6])}) };
	}).filter(Boolean);
}
export function writeUrlState(specs, extra = {}) {
	const url = new URL(location.href);
	url.searchParams.set('p', encodeSpecs(specs));
	for (const [k, v] of Object.entries(extra)) { if (v == null || v === '') url.searchParams.delete(k); else url.searchParams.set(k, v); }
	history.replaceState(null, '', url);
}
export function readUrlState() {
	const url = new URL(location.href);
	return { specs: decodeSpecs(url.searchParams.get('p')), params: url.searchParams };
}

export function downloadText(filename, text, mime = 'text/plain') {
	const blob = new Blob([text], { type: mime });
	const a = document.createElement('a');
	a.href = URL.createObjectURL(blob);
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function safeFilename(text) { return (text || 'lilypoint').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lilypoint'; }
