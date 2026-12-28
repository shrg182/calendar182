import 'fake-indexeddb/auto'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {EntryStore} from '../src/entryStore.ts'
import type {EntryV2} from '../src/entryMigration.ts'
import {planEntryMigration} from '../src/entryMigration.ts'
const entry=(title:string):EntryV2=>({entryId:'entry:'+crypto.randomUUID(),date:'2026-12-23',title,body:'text',time:null,deleted:false,createdAt:'2026-12-23T12:00:00Z',updatedAt:'2026-12-23T12:00:00Z',legacyText:''})
test('isolated entries support same-date independent updates, queue/history and tombstones',async()=>{
 const store=new EntryStore('crud'),a=entry('one'),b=entry('two');await store.save(a);await store.save(b);await store.save({...a,title:'changed'});assert.equal((await store.list()).length,2);assert.equal((await store.queue()).length,3);assert.equal((await store.history()).length,3);await store.save({...a,title:'',body:'',deleted:true});assert.equal((await store.list()).find(row=>row.entryId===b.entryId)?.title,'two');assert.equal((await new EntryStore('other').list()).length,0)
})
test('migration is scoped, resumable and does not duplicate pending operations',async()=>{
 const store=new EntryStore('migration'),note={date:'2026-12-23',text:'legacy',deleted:false,operationId:'old-op',createdAt:'2026-12-23T12:00:00Z',updatedAt:'2026-12-23T12:00:00Z'},plan=planEntryMigration('migration',[note],[],[note]);assert.equal(await store.migrate(plan),true);assert.equal(await store.migrate(plan),false);assert.equal((await store.list()).length,1);assert.equal((await store.queue()).length,1);await assert.rejects(new EntryStore('wrong').migrate(plan))
})
test('shared save validates all entries before committing any of them',async()=>{
 const store=new EntryStore('atomic-save'),a=entry('valid'),b={...entry('invalid'),body:'x'.repeat(20001)};await assert.rejects(store.saveMany([a,b]));assert.equal((await store.list()).length,0);assert.equal((await store.queue()).length,0);await store.saveMany([a,entry('second')]);assert.equal((await store.list()).length,2)
})
