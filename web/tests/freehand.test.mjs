import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gradeWriting } from '../.test-build/freehand.js';
import { readCollection, gainXp } from '../.test-build/collection.js';
const sun = JSON.parse(readFileSync(new URL('./fixtures/sun.json', import.meta.url)));

test('correct free-hand day passes with a score of 100, including small finger variation', () => {
  for (const strokes of [sun, sun.map(s => s.map((p,i) => ({x:p.x + Math.sin(i)*2,y:p.y + Math.cos(i)*2})))]) {
    assert.deepEqual(gradeWriting(strokes,sun), {score:100,passed:true,findings:[]});
  }
});
test('reversed stroke gives its expected direction and fails for day', () => {
  const drawn = sun.map((s,i) => i === 2 ? [...s].reverse() : s);
  const result = gradeWriting(drawn,sun);
  assert.equal(result.passed,false);
  assert.deepEqual(result.findings,[{type:'reversed',stroke:3,expected:'left to right'}]);
});
test('free-hand size and position are fitted together without distorting proportions', () => {
  for (const scale of [.7, 1.3]) {
    const drawn=sun.map(s=>s.map(p=>({x:(p.x-30)*scale+5,y:(p.y-24)*scale+5})));
    assert.deepEqual(gradeWriting(drawn,sun),{score:100,passed:true,findings:[]});
  }
  const moved=sun.map((s,i)=>i===2?s.map(p=>({x:p.x+30,y:p.y+30})):s);
  assert.ok(gradeWriting(moved,sun).findings.some(f=>f.type==='shape' && f.issue==='misplaced'));
  const tiny=sun.map(s=>s.map(p=>({x:p.x*.05,y:p.y*.05})));
  assert.equal(gradeWriting(tiny,sun).passed,false);
  const stretched=sun.map(s=>s.map(p=>({x:p.x*.3,y:p.y})));
  assert.equal(gradeWriting(stretched,sun).passed,false);
});
test('swapped strokes are assigned once and report their actual order', () => {
  const result = gradeWriting([sun[0],sun[2],sun[1],sun[3]],sun);
  assert.equal(result.passed,false);
  assert.deepEqual(result.findings,[{type:'order',stroke:2,drawnAs:3},{type:'order',stroke:3,drawnAs:2}]);
});
test('missing and extra strokes have count findings; a missing stroke does not invent order errors', () => {
  assert.deepEqual(gradeWriting(sun.slice(1),sun),{score:75,passed:false,findings:[{type:'missing',count:1}]});
  assert.ok(gradeWriting([...sun,sun[3]],sun).findings.some(f => f.type==='extra' && f.count===1));
  assert.deepEqual(gradeWriting([],sun),{score:0,passed:false,findings:[{type:'missing',count:4}]});
});
test('length and placement defects are named, and a tap does not pass', () => {
  for (const [issue,changed] of [
    ['too short',sun[2].slice(0,20)],
    ['too long',[...sun[2],...[...sun[2]].reverse(),...sun[2]]],
    ['misplaced',sun[0].map(p=>({x:p.x-20,y:p.y}))],
  ]) {
    const at=issue==='misplaced'?0:2, drawn=sun.map((s,i)=>i===at?changed:s);
    assert.ok(gradeWriting(drawn,sun).findings.some(f=>f.type==='shape' && f.issue===issue));
  }
  assert.equal(gradeWriting(sun.map(s=>[s[0],s[0]]),sun).passed,false);
});
test('clean guided unlock is optional, validated, and survives other practice rewards', () => {
  const pool=[{literal:'日'}];
  assert.deepEqual(readCollection('{"日":{"level":1,"xp":20,"guidedClean":true}}',pool),{'日':{level:1,xp:20,guidedClean:true}});
  assert.deepEqual(readCollection('{"日":{"level":1,"xp":20,"guidedClean":"true"}}',pool),{'日':{level:1,xp:20}});
  assert.deepEqual(gainXp({level:1,xp:20,guidedClean:true},30),{level:2,xp:25,guidedClean:true});
});
