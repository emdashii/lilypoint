import assert from 'node:assert/strict';
import { defaultSpec, encodeSpecs, decodeSpecs, toLilyPond } from '../dist/proto/shared/core.js';
import { abc, generatePhrase, transportOptions } from '../dist/proto/shared/studio.js';
import { onWidthChange, shortcutKey } from '../dist/proto/shared/ui.js';
import { midiBytes } from '../dist/proto/shared/midi.js';

const specs=[defaultSpec({key:'C',seed:42,tempo:80}),defaultSpec({key:'C',seed:43,tempo:110}),defaultSpec({key:'C',seed:44,tempo:110,time:'3/4'})];
assert.deepEqual(decodeSpecs(encodeSpecs(specs)),specs);
const legacy=defaultSpec({seed:42});
assert.deepEqual(decodeSpecs(encodeSpecs([legacy])),[legacy]);
assert.deepEqual(decodeSpecs(''),[],'An intentionally empty sheet stays empty');
const typedTempo=value=>{
  const fields={tempo:{value},hands:{value:'both'},countin:{checked:false},loop:{checked:false}};
  globalThis.document={getElementById:id=>fields[id]};
  try { return transportOptions().tempo; } finally { delete globalThis.document; }
};
for(const [typed,tempo] of [['',80],['0',80],['29',30],['30',30],['30.5',31],['200',200],['201',200]]) {
  const spec=defaultSpec({key:'C',seed:1,measures:2,tempo:typedTempo(typed)});
  assert.equal(spec.tempo,tempo,`Typed tempo ${JSON.stringify(typed)}`);
  assert.deepEqual(decodeSpecs(encodeSpecs([spec])),[spec],`Typed tempo ${JSON.stringify(typed)} keeps its phrase`);
}
assert.deepEqual(decodeSpecs('C.major.1.2.2-4.1.30.5_D.minor.2.4.4-4.7.80'),
  [defaultSpec({key:'C',measures:2,time:'2/4',seed:1,tempo:31}),defaultSpec({key:'D',mode:'minor',species:2,seed:7,tempo:80})]);
assert.deepEqual([{},{ctrlKey:true},{metaKey:true},{altKey:true}].map(held=>shortcutKey({key:'R',...held})),['r','','',''],'Ctrl+R and Cmd+R reload the page without rerolling a phrase');
{
  let resized,runs=0;const wait=()=>new Promise(done=>setTimeout(done,5));
  Object.assign(globalThis,{innerWidth:400,addEventListener:(type,fn)=>{assert.equal(type,'resize');resized=fn;}});
  onWidthChange(()=>runs++,0);
  resized();await wait();assert.equal(runs,0,'a phone address bar changing the height does not stop playback');
  globalThis.innerWidth=800;resized();await wait();assert.equal(runs,1);
  resized();await wait();assert.equal(runs,1);
  delete globalThis.innerWidth;delete globalThis.addEventListener;
}
const results=specs.map(generatePhrase);
const score=abc(results);
assert.equal((score.match(/^Q:/gm)||[]).length,1);
assert.equal((score.match(/\[Q:1\/4=110\]/g)||[]).length,1,'Only the changed tempo is printed');
assert.equal((score.match(/\[M:3\/4\]/g)||[]).length,2,'Meter change appears in both voices');
assert.equal((score.match(/\[M:4\/4\]/g)||[]).length,0,'An unchanged meter is not repeated');
assert.equal((score.match(/\[K:C\]/g)||[]).length,0,'An unchanged key is not repeated');
const ly=await toLilyPond(results);
assert.equal((ly.match(/\\tempo 4 = /g)||[]).length,2);
const midi=midiBytes(results);
assert.equal(new TextDecoder().decode(midi.slice(0,4)),'MThd');
const midiTempos=[];
for(let i=0;i<midi.length-5;i++)if(midi[i]===255&&midi[i+1]===81&&midi[i+2]===3)midiTempos.push((midi[i+3]<<16)|(midi[i+4]<<8)|midi[i+5]);
assert.deepEqual(midiTempos,[750000,Math.round(60000000/110)]);
let pos=22,at=0;
const readVariable=()=>{let n=0,b;do{b=midi[pos++];n=(n<<7)|(b&127);}while(b&128);return n;};
const timedTempos=[],timedMeters=[];
while(pos<midi.length){
  at+=readVariable();assert.equal(midi[pos++],255);
  const type=midi[pos++],length=readVariable(),data=midi.slice(pos,pos+length);pos+=length;
  if(type===81)timedTempos.push([at,(data[0]<<16)|(data[1]<<8)|data[2]]);
  if(type===88)timedMeters.push([at,data[0],data[1]]);
  if(type===47)break;
}
assert.deepEqual(timedTempos,[[0,750000],[7680,Math.round(60000000/110)]]);
assert.deepEqual(timedMeters,[[0,4,2],[15360,3,2]]);
assert.equal(at,21120,'The conductor track spans every phrase');
for(const [key,mode,tonic,accidentals] of [['C','major',0,0],['C','minor',0,3],['Eb','major',3,3]]) {
  const r=generatePhrase(defaultSpec({key,mode,seed:42}));
  assert.equal(r.lower[0].midi%12,tonic);
  assert.equal(r.lower.at(-1).midi%12,tonic);
  assert.equal(r.keyInfo.notes.length,accidentals);
}
console.log('Phrase tempos round-trip; repeated markings are omitted; C minor stays on C.');
