import assert from 'node:assert/strict';
import { generatePhrase } from '../dist/proto/shared/studio.js';
import { snapshot, restore, scoreFile, scoreHash, linkedScore, keepScoreLink, Collection, COLLECTION_KEY, parseCollection } from '../dist/proto/shared/collection.js';
import { toPlaybackNotes } from '../dist/proto/shared/notation.js';
import { midiBytes } from '../dist/proto/shared/midi.js';
import { toLilyPond } from '../dist/proto/shared/core.js';

const result=generatePhrase({key:'D',mode:'minor',species:4,measures:4,time:'4/4',seed:42,tempo:93,upperClef:'alto',lowerClef:'bass'});
const saved=snapshot(result),reopened=restore(JSON.parse(JSON.stringify(saved)));
const zero=generatePhrase({key:'C',mode:'major',species:1,measures:4,time:'4/4',seed:0,tempo:80});
assert.equal(snapshot(restore(snapshot(zero))).effectiveSeed,zero.spec.seed,'existing safe-integer URL seeds remain savable');
assert.deepEqual(snapshot(reopened),saved);
const musicalPlayback=r=>toPlaybackNotes([r]).notes.map(({phraseId,...note})=>note);
assert.deepEqual(musicalPlayback(reopened),musicalPlayback(result));
assert.deepEqual(midiBytes([reopened]),midiBytes([result]));
assert.equal(await toLilyPond([reopened]),await toLilyPond([result]));
{
  const meta={name:'100% "A" & B + C',composer:'x'},link=new URL('https://lilypoint.test/practice.html'+scoreHash([result,result,zero],meta));
  assert.equal(link.search,'','a handed-over score stays out of the request, because the server refuses URLs over about 10 KB');
  assert.deepEqual(scoreFile(linkedScore(link).results,linkedScore(link)),scoreFile([result,result,zero],meta));
  const old=new URL('https://lilypoint.test/?score='+encodeURIComponent(JSON.stringify(scoreFile([result],meta))));
  assert.equal(linkedScore(old).name,meta.name,'links made before the fragment still open');
  assert.equal(linkedScore(new URL('https://lilypoint.test/?p=x#content')),null);
}
{
  let changed,reloads=0;const replaced=[],score='https://lilypoint.test/#score=x';
  Object.assign(globalThis,{addEventListener:(type,fn)=>{assert.equal(type,'hashchange');changed=fn;},location:{hash:'',reload:()=>reloads++},history:{replaceState:(state,title,url)=>replaced.push(url)}});
  keepScoreLink();
  location.hash='#content';changed({oldURL:score});assert.deepEqual([replaced,reloads],[[score],0],'a skip link does not drop the open score');
  changed({oldURL:'https://lilypoint.test/'});assert.equal(replaced.length,1);
  location.hash='#score=y';changed({oldURL:score});assert.deepEqual([replaced.length,reloads],[1,1]);
  location.hash='';changed({oldURL:score});assert.deepEqual([replaced.length,reloads],[1,2],'Back to the plain page opens it');
  for(const name of ['addEventListener','location','history'])delete globalThis[name];
}
let raw=null,deny=false;
const storage={getItem:()=>raw,setItem:(key,value)=>{assert.equal(key,COLLECTION_KEY);if(deny)throw new Error('quota');raw=value;}};
const collection=new Collection(()=>storage);collection.add([result],{name:'Suspensions'});
const original=raw,entries=structuredClone(collection.data.entries);
deny=true;assert.throws(()=>collection.remove(entries[0].id),/Export a backup/);
assert.equal(raw,original);assert.deepEqual(collection.data.entries,entries);
assert.equal(JSON.parse(collection.export()).entries.length,0,'failed deletion can be exported without changing stored data');
assert.throws(()=>collection.add([result],{name:'Second'}),/Export a backup/);
assert.equal(JSON.parse(collection.export()).entries.length,2,'quota failure offers the proposed save in a backup');
deny=false;
for(const mutate of [file=>file.schemaVersion++,file=>file.entries[0].scores[0].upper[0].ticks++,file=>file.entries[0].scores[0].lower[0].midi++,file=>file.entries.push(file.entries[0])]){
  const broken=JSON.parse(original);mutate(broken);assert.throws(()=>collection.import(JSON.stringify(broken)));assert.equal(raw,original);assert.deepEqual(collection.data.entries,entries);
}
const other=new Collection(()=>({getItem:()=>null,setItem:(key,value)=>{raw=value;}}));other.import(original);
assert.deepEqual(other.data,parseCollection(original));other.import(original);assert.equal(other.data.entries.length,1);
const corrupt=new Collection(()=>({getItem:()=>'{broken',setItem:()=>assert.fail('must not overwrite corrupt storage')}));
assert.throws(()=>corrupt.add([result],{name:'New'}));assert.equal(corrupt.export(),'{broken');
const denied=new Collection(()=>{throw new Error('denied');});assert.throws(()=>denied.add([result],{name:'Offline'}));assert.ok(denied.export());
{
  let shared=null;const tabs=()=>({getItem:()=>shared,setItem:(_,value)=>{shared=value;}});
  const one=new Collection(tabs),two=new Collection(tabs);
  one.add([result],{name:'tab one A'});two.add([result],{name:'tab two B'});
  assert.deepEqual(parseCollection(shared).entries.map(e=>e.name),['tab one A','tab two B'],'the second tab keeps the first tab\'s save');
  assert.deepEqual(two.data.entries.map(e=>e.name),['tab one A','tab two B'],'the saving tab shows both saves');
  one.remove(one.data.entries[0].id);
  assert.deepEqual(parseCollection(shared).entries.map(e=>e.name),['tab two B'],'a stale tab deletes only its own choice');
  two.add([result],{name:'tab two C'});
  assert.deepEqual(parseCollection(shared).entries.map(e=>e.name),['tab two B','tab two C'],'a stale tab does not bring back a deletion');
  const three=new Collection(tabs);one.import(JSON.stringify({kind:'collection',schemaVersion:1,entries:[{...JSON.parse(shared).entries[0],id:'imported'}]}));
  assert.deepEqual(parseCollection(shared).entries.map(e=>e.id).at(-1),'imported');assert.equal(parseCollection(shared).entries.length,3,'import merges with the stored collection');
  three.add([result],{name:'tab three'});assert.equal(parseCollection(shared).entries.length,4);
  shared='{broken';assert.throws(()=>two.add([result],{name:'lost'}),/could not/i);assert.equal(shared,'{broken','damaged storage written by another tab is not overwritten');
  assert.equal(JSON.parse(two.export()).entries.at(-1).name,'lost','the refused save can still be exported');
}
console.log('Exact collection snapshots, exports, atomic imports, quota and corrupt-storage recovery passed.');
