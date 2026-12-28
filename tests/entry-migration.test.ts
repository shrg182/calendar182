import {test} from 'node:test'
import assert from 'node:assert/strict'
import {legacyEntryId,planEntryMigration} from '../src/entryMigration.ts'
import type {Note} from '../src/notes.ts'
const note=(date:string,text:string,id:string):Note=>({date,text,operationId:id,deleted:false,createdAt:'2026-01-01T12:00:00Z',updatedAt:'2026-01-02T12:00:00Z'})
test('read-only migration is deterministic and retains titles, exact text, history and queued order',()=>{
 const first=note('2026-12-23','Original','old'),current=note('2026-12-23','# 标题\r\n\r\n正文','new'),deleted={...note('2026-12-24','','delete'),deleted:true}
 const input=structuredClone({current:[current,deleted],history:[first],pending:[first,current,current]})
 const before=JSON.stringify(input),a=planEntryMigration('account-a',input.current,input.history,input.pending),b=planEntryMigration('account-a',input.current,input.history,input.pending)
 assert.deepEqual(a,b);assert.equal(JSON.stringify(input),before);assert.equal(a.entries[0].entryId,'legacy:2026-12-23');assert.equal(a.entries[0].title,'标题');assert.equal(a.entries[0].body,'正文');assert.equal(a.entries[0].legacyText,current.text);assert.equal(a.entries[1].deleted,true)
 assert.deepEqual(a.pending.map(note=>note.operationId),['legacy-op:old','legacy-op:new']);assert.equal(a.history.length,3)
 assert.equal(planEntryMigration('account-b',[current],[],[]).scope,'account-b')
})
test('same legacy date maps consistently across devices, metadata differences do not conflict',()=>{
 const current=note('2026-12-23','same','id'),remote={...current,updatedAt:'2026-02-01T12:00:00Z'}
 const plan=planEntryMigration('owner',[current],[remote],[]);assert.equal(plan.history.length,1);assert.equal(plan.history[0].updatedAt,current.updatedAt)
 assert.equal(legacyEntryId(current.date),legacyEntryId(remote.date));assert.throws(()=>legacyEntryId('2026-02-30'));assert.throws(()=>planEntryMigration('owner',[current],[{...remote,text:'different'}],[]));assert.throws(()=>planEntryMigration('owner',[current,current],[],[]))
})
