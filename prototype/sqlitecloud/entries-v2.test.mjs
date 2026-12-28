import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './test-support.mjs';
const entry=(title)=>({entryId:'entry:'+crypto.randomUUID(),date:'2026-12-23',title,body:'body',time:null,deleted:false,createdAt:'2026-12-23T12:00:00Z',updatedAt:'2026-12-23T12:00:00Z'});
test('v2 trial is gated; independent same-day entries, retries, CAS and owner isolation',async t=>{
 const h=fixture(t,{ENTRY_V2_ENABLED:'true'}),owner=await h.login(),other=await h.login(202);
 const cap=await (await h.request('/api/v2/capabilities',undefined,owner.token)).json();assert.equal(cap.entriesV2,true);
 const write=async(op,token=owner.token)=>h.request('/api/v2/entries',{epoch:cap.epoch,operation:op},token);
 const a={id:crypto.randomUUID(),baseRevision:0,entry:entry('one')},b={id:crypto.randomUUID(),baseRevision:0,entry:entry('two')};
 const first=await (await write(a)).json();assert.ok(first.record.revision>0);assert.equal((await write(b)).status,200);assert.deepEqual(await (await write(a)).json(),first);
 assert.equal((await write({...a,entry:{...a.entry,title:'changed'}})).status,409);
 assert.equal((await write({...a,id:crypto.randomUUID()})).status,409);
 assert.equal((await write({id:crypto.randomUUID(),baseRevision:first.record.revision,entry:{...a.entry,title:'',body:'',deleted:true}})).status,200);
 const own=await (await h.request('/api/v2/changes?cursor=0',undefined,owner.token)).json(),foreign=await (await h.request('/api/v2/changes?cursor=0',undefined,other.token)).json();assert.equal(own.changes.length,3);assert.equal(foreign.changes.length,0);
 const off=fixture(t),offOwner=await off.login();assert.equal((await off.request('/api/v2/capabilities',undefined,offOwner.token)).status,404);
 assert.equal((await write({...b,id:crypto.randomUUID(),entry:{...b.entry,time:'25:00'}})).status,400);
});
