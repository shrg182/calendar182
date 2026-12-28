import 'fake-indexeddb/auto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './test-support.mjs';
import {EntryStore} from '../../src/entryStore.ts';
import {syncEntries} from '../../src/entrySync.ts';
const entry=title=>({entryId:'entry:'+crypto.randomUUID(),date:'2026-12-23',title,body:'body',time:null,deleted:false,createdAt:'2026-12-23T12:00:00Z',updatedAt:'2026-12-23T12:00:00Z',legacyText:''});
test('two browser stores synchronize independent entries, retries, deletions and retain conflicts',async t=>{
 const h=fixture(t,{ENTRY_V2_ENABLED:'true'}),owner=await h.login(),api=async(path,body)=>{const response=await h.request('/api/'+path,body,owner.token);const value=await response.json();if(!response.ok)throw Error(value.error||'Conflict');return value};
 const a=new EntryStore('sync-device-a'),b=new EntryStore('sync-device-b'),one=entry('one'),two=entry('two');await a.save(one);await a.save(two);await a.save({...one,title:'updated'});await syncEntries(a,api);assert.equal((await a.queue()).length,0);await syncEntries(b,api);assert.equal((await b.list()).length,2);assert.equal((await b.list()).find(e=>e.entryId===one.entryId).title,'updated');
 await b.save({...two,title:'',body:'',deleted:true});await syncEntries(b,api);await syncEntries(a,api);assert.equal((await a.list()).find(e=>e.entryId===two.entryId).deleted,true);
 await a.save({...one,title:'device A'});await b.save({...one,title:'device B'});await syncEntries(a,api);await assert.rejects(syncEntries(b,api));assert.equal((await b.queue()).length,1);assert.equal((await b.list()).find(e=>e.entryId===one.entryId).title,'device B');
});
