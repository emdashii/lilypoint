import assert from 'node:assert/strict';
import { generatePhrase, linkedPhrase } from '../dist/proto/shared/studio.js';
import { decodeSpecs } from '../dist/proto/shared/core.js';
import { CantusFirmus } from '../dist/cantus-firmus.js';

const original = CantusFirmus.prototype.generate;
const failNext = (count, message = 'Cantus firmus search exhausted its budget or legal melodies') => {
  CantusFirmus.prototype.generate = function () {
    if (count-- > 0) throw new Error(message);
    return original.call(this);
  };
};
const pitches = r => [r.upper, r.lower].map(voice => voice.map(e => e.pitch));
try {
  for (const [species, seed] of [[1, 6], [4, 1]]) {
    const spec = { key: 'G', mode: 'minor', species, seed, measures: 4, time: '4/4' };
    failNext(2);
    const result = generatePhrase(spec);
    CantusFirmus.prototype.generate = original;
    assert.ok(result, 'Recovery returns a phrase');
    for (const field of ['key', 'mode', 'species', 'measures', 'time']) assert.equal(result.spec[field], spec[field]);
    assert.equal(result.spec.seed, seed + 2, 'Two exhausted searches advance the stored seed twice');
    assert.deepEqual(pitches(result), pitches(generatePhrase({ ...spec, seed: seed + 2 })), 'The stored seed reproduces the recovered phrase');
  }
  failNext(6);
  assert.throws(() => generatePhrase({ key: 'C', mode: 'major', species: 1, seed: 1, measures: 2, time: '4/4' }), /search exhausted/, 'Six exhausted searches give up');
  failNext(1, 'unrelated failure');
  assert.throws(() => generatePhrase({ key: 'C', mode: 'major', species: 1, seed: 1, measures: 2, time: '4/4' }), /unrelated failure/, 'Other errors are not retried');
} finally {
  CantusFirmus.prototype.generate = original;
}
try {
  failNext(2, 'No valid fourth species counterpoint found for cantus firmus [40, 42, 40]');
  const spec = { key: 'D', mode: 'minor', species: 4, seed: 9, measures: 4, time: '4/4' };
  assert.equal(generatePhrase(spec).spec.seed, 11, 'An unsolvable counterpoint also retries with the next seed');
} finally {
  CantusFirmus.prototype.generate = original;
}

const opened = text => decodeSpecs(text).map((spec, i) => linkedPhrase(spec, i));
const settings = r => r && { key: r.spec.key, mode: r.spec.mode, species: r.spec.species, measures: r.spec.measures, time: r.spec.time, tempo: r.spec.tempo };
{
  const [{ result, notice }] = opened('Fs.minor.4.16.6-8.1.200');
  assert.deepEqual(settings(result), { key: 'F#', mode: 'minor', species: 4, measures: 16, time: '6/8', tempo: 200 }, 'Sixteen bars of minor fourth species open as asked');
  assert.equal(notice, '');
}
try {
  failNext(6, 'No valid fourth species counterpoint found for cantus firmus [40, 42, 40]');
  const [{ result, notice }] = opened('Fs.minor.4.16.6-8.1.200');
  assert.deepEqual(settings(result), { key: 'F#', mode: 'minor', species: 4, measures: 4, time: '6/8', tempo: 200 }, 'A phrase that cannot be written keeps its key, mode, meter and tempo at four bars');
  assert.match(notice, /Phrase 1 .*F# minor, fourth species, 16 bars of 6\/8.*4 bars/);
} finally {
  CantusFirmus.prototype.generate = original;
}
{
  const [{ result, notice }] = opened('C.major.1.0.4-4.1');
  assert.deepEqual(settings(result), { key: 'C', mode: 'major', species: 1, measures: 4, time: '4/4', tempo: 80 }, 'Zero bars opens four bars');
  assert.equal(result.spec.seed, 1, 'Valid settings in a damaged link are kept, including the seed');
  assert.match(notice, /Phrase 1/);
}
for (const text of ['H.major.1.4.4-4.1', 'C.lydian.1.4.4-4.1', 'C.major.9.4.4-4.1', 'C.major.1.4.5-4.1', 'C.major.1.4.4-4.x', 'C.major.1.99999.4-4.1']) {
  const [{ result, notice }] = opened(text);
  assert.ok(result?.upper.length, `${text} opens a phrase`);
  assert.match(notice, /Phrase 1/, `${text} explains the change`);
}
{
  const [first, second] = opened('D.minor.4.4.4-4.104733.80_H.major.1.4.4-4.1');
  assert.equal(first.notice, '', 'A phrase that can be written as linked opens silently');
  assert.equal(first.result.spec.seed, 104733);
  assert.match(second.notice, /^Phrase 2’s link/);
}
try {
  CantusFirmus.prototype.generate = function () { throw new Error('unrelated failure'); };
  const { result, notice } = linkedPhrase({ key: 'C', mode: 'major', species: 1, seed: 1, measures: 4, time: '4/4' }, 0);
  assert.equal(result, null, 'When nothing can be written there is no phrase');
  assert.match(notice, /Phrase 1 could not be written/);
} finally {
  CantusFirmus.prototype.generate = original;
}
console.log('Exhausted cantus searches retry with the next seed and keep the requested settings.');
console.log('Links that cannot be written open the closest phrase that can, with a notice.');
