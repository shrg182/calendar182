import 'fake-indexeddb/auto'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {EntryStore} from '../src/entryStore.ts'
import {exportEntryArchive,importEntryArchive,parseEntryArchive} from '../src/entryBackup.ts'
import {exportBackup,parseBackup,storageScope} from '../src/notes.ts'
const make=(title:string)=>({entryId:'entry:'+crypto.randomUUID(),date:'2026-12-24',title,body:'First line\nMore content',time:null,deleted:false,createdAt:'2026-12-24T12:00:00Z',updatedAt:'2026-12-24T12:00:00Z',legacyText:''})
test('general backup includes multiple entries and restores them into fresh storage after reopening',async()=>{
 Object.defineProperty(globalThis,'location',{value:{search:'?entryTrial=1'},configurable:true})
 const source=new EntryStore(storageScope()),a=make('one'),b=make('two');await source.saveMany([a,b])
 const raw=JSON.parse(JSON.stringify(await exportBackup())),parsed=parseBackup(raw);assert.equal(parsed.entriesBackup?.entries.length,2)
 const scope='restored-'+crypto.randomUUID();await importEntryArchive(scope,parsed.entriesBackup!,'keep')
 const reopened=new EntryStore(scope);assert.deepEqual((await reopened.list()).map(e=>e.title).sort(),['one','two']);assert.equal((await reopened.queue()).length,2)
 await importEntryArchive(scope,parsed.entriesBackup!,'keep');assert.equal((await reopened.queue()).length,2)
 assert.equal(parseBackup(await exportEntryArchive(scope)).entriesBackup?.entries.length,2)
 const invalid=structuredClone(parsed.entriesBackup!);invalid.entries[0].body='x'.repeat(20001);await assert.rejects(importEntryArchive(scope,invalid,'replace'));assert.equal((await reopened.list()).length,2)
 assert.throws(()=>parseEntryArchive({...parsed.entriesBackup,version:3}))
 delete (globalThis as {location?:unknown}).location
})
