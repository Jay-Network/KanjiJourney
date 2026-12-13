import test from 'node:test';
import assert from 'node:assert/strict';
import { currentLiveRecord, classStatusReader } from '../.test-build/tip-records.js';
import { ollamaTipModel } from '../.test-build/tip-model.js';

test('only a fresh, true record for kanji-tip enables model wording',async()=>{
  const now=Date.parse('2026-12-13T10:00:00Z');
  const record={class:'kanji-tip',live:true,updated_at:'2026-12-13T09:59:00Z'};
  assert.equal(currentLiveRecord(record,now),true);
  for(const update of [{live:false},{live:'true'},{class:'different'},{updated_at:'2026-12-06T10:00:00Z'},{updated_at:'2026-12-14T10:00:00Z'},{updated_at:'bad'}]) assert.equal(currentLiveRecord({...record,...update},now),false);
  assert.equal(await classStatusReader(undefined)(),false);
  assert.equal(await classStatusReader('/dev/null')(),false);
});
test('Ollama adapter uses the owner chat contract and caps response size',async()=>{
  let body;
  const signal=new AbortController().signal;
  const adapter=ollamaTipModel('http://engine/api/chat','qwen2.5:7b-instruct',async(_url,options)=>{
    assert.equal(options.signal,signal);body=JSON.parse(options.body);
    return Response.json({message:{role:'assistant',content:'Stroke 3 goes left to right.'}});
  });
  assert.equal(await adapter('Kanji: 日. FIX 1: stroke 3 goes left to right.',signal),'Stroke 3 goes left to right.');
  assert.equal(body.model,'qwen2.5:7b-instruct');
  assert.equal(body.stream,false);
  assert.deepEqual(body.options,{num_predict:60,temperature:0.2});
  assert.equal(body.keep_alive,'30m');
  assert.equal(body.messages[1].content,'Kanji: 日. FIX 1: stroke 3 goes left to right.');
  assert.equal(await ollamaTipModel('http://engine/api/chat','model',async()=>new Response('x'.repeat(9000)))('prompt',signal),null);
  assert.equal(ollamaTipModel(undefined,'model'),undefined);
});
