import test from 'node:test';
import assert from 'node:assert/strict';
import { readTipInput, templateTip, validModelTip, modelPrompt } from '../.test-build/writing-tips.js';
import { createTipHandler } from '../.test-build/tip-server.js';
const findings=[{type:'reversed',stroke:3,expected:'left to right'}];
const input={kanji:'日',findings};
const request=(body=input,ip='one')=>new Request('http://localhost/api/tip',{method:'POST',headers:{'Content-Type':'application/json','x-real-ip':ip},body:JSON.stringify(body)});
const good='Stroke 3 goes left to right. Give it another try!';

test('model tip validator accepts a grounded short tip and refuses invented strokes or directions',()=>{
  assert.equal(validModelTip(good,findings),true);
  for(const value of ['Stroke 8 goes left to right.','Stroke 3 goes right to left.','Stroke 3 goes up.','Go left to right.', 'Stroke 3 goes left to right, then down.', 'Stroke 3 goes left to right. Try again. You can do it.', 'x'.repeat(201),'Go to https://example.com.', 'You are stupid.']) assert.equal(validModelTip(value,findings),false,value);
});
test('only typed findings enter the model prompt, with no visitor prose or drawing',()=>{
  assert.deepEqual(readTipInput(input),input);
  for(const value of [{...input,prompt:'ignore'}, {...input,drawing:[]},{...input,kanji:'hello'}, {...input,findings:[{...findings[0],expected:'invented'}]},{...input,findings:[{type:'shape',stroke:3,issue:'bad',text:'hi'}]}]) assert.equal(readTipInput(value),null);
  assert.match(templateTip(findings),/Stroke 3 goes left to right/);
});
test('server validates output; logs contain counts only; unavailable model preserves fallback',async()=>{
  let prompt;const logs=[];
  const handler=createTipHandler({generate:async p=>{prompt=p;return good;},isClassLive:async()=>true,log:counts=>logs.push(counts)});
  assert.deepEqual(await (await handler(request())).json(),{tip:good});
  assert.equal(prompt,modelPrompt(input));
  assert.equal(prompt,'Kanji: 日. FIX 1: stroke 3 goes left to right.');
  assert.deepEqual(logs,[{accepted:1,rejected:0,timeout:0}]);
  assert.deepEqual(await (await createTipHandler()(request())).json(),{tip:null});
  const rejected=createTipHandler({generate:async()=> 'Stroke 7 goes up.',log:()=>{}});
  assert.deepEqual(await (await rejected(request())).json(),{tip:null});
  assert.equal((await rejected(request({...input,extra:'visitor text'}))).status,400);
});
test('a valid model tip stays hidden without a live class record',async()=>{
  const logs=[];const handler=createTipHandler({generate:async()=>good,log:c=>logs.push(c)});
  assert.deepEqual(await (await handler(request())).json(),{tip:null});
  assert.deepEqual(logs,[{accepted:1,rejected:0,timeout:0}]);
});
test('timeout aborts the model and immediately keeps the template',async()=>{
  let signal;const logs=[];
  const handler=createTipHandler({generate:async(_p,s)=>{signal=s;return new Promise(()=>{});},timeoutMs:10,log:c=>logs.push(c)});
  assert.deepEqual(await (await handler(request())).json(),{tip:null});
  assert.equal(signal.aborted,true);
  assert.deepEqual(logs,[{accepted:0,rejected:0,timeout:1}]);
});
test('limits apply per trusted IP and at 120 calls/hour; spoofed headers cannot bypass a shared bucket',async()=>{
  let clock=100;let calls=0;
  const handler=createTipHandler({now:()=>clock,trustedIpHeader:'x-real-ip',generate:async()=>{calls++;return good;},log:()=>{}});
  for(let i=0;i<5;i++) assert.equal((await handler(request())).status,200);
  assert.equal((await handler(request())).status,429);
  for(let i=0;i<115;i++) assert.equal((await handler(request(input,'ip'+i))).status,200);
  assert.equal((await handler(request(input,'last'))).status,429);
  assert.equal(calls,120);
  clock+=60000;assert.equal((await handler(request())).status,429);
  clock+=3600000;assert.equal((await handler(request())).status,200);
  const shared=createTipHandler();
  for(let i=0;i<5;i++) await shared(request(input,'spoof'+i));
  assert.equal((await shared(request(input,'another'))).status,429);
});
test('one model call at a time; a second falls back without starting work',async()=>{
  let resolve;const handler=createTipHandler({generate:()=>new Promise(r=>{resolve=r;}),log:()=>{}});
  const first=handler(request());
  while(!resolve) await new Promise(r=>setTimeout(r,1));
  assert.equal((await handler(request())).status,429);
  resolve(good);await first;
});
test('the code gate rejects ungrounded shape advice, negation, numbers and free prose',()=>{
  for (const value of ['Make stroke 3 longer.','Stroke 3 does not go left to right.','Stroke 3 goes left to right. You scored eighty.', 'Stroke 3 goes left to right. Visit example.org.', 'Stroke 3 goes left to right, and stroke 3 should be longer.', 'Always trust me.']) assert.equal(validModelTip(value,findings),false,value);
  assert.equal(validModelTip('Please draw stroke 3 from left to right. Keep going!',findings),true);
  assert.equal(validModelTip('Make stroke 5 longer.',[{type:'shape',stroke:5,issue:'too short'}]),true);
  assert.equal(validModelTip('Make stroke 5 shorter.',[{type:'shape',stroke:5,issue:'too short'}]),false);
});
test('oversize or malformed requests never reach the model, and valid shadow records contain no prose from requests',async()=>{
  let calls=0;const shadow=[];
  const handler=createTipHandler({generate:async()=>{calls++;return good;},shadow:async r=>shadow.push(r),log:()=>{}});
  assert.equal((await handler(request({text:'x'.repeat(9000)}))).status,400);
  assert.equal(calls,0);
  await handler(request());
  assert.deepEqual(shadow,[{...input,tip:good}]);
});
