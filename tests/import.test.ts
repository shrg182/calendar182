import 'fake-indexeddb/auto'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseBackup,importNotes,saveNote,readNotes,exportBackup} from '../src/notes.ts'
const legacy=(text='Imported',date='2026-11-16')=>({app:'daymark',version:1,notes:[{date,text,createdAt:'2026-11-01T12:00:00Z',updatedAt:'2026-11-02T12:00:00Z'}]})
test('legacy imports keep existing by default and preserve overwritten text',async()=>{
 await saveNote('2026-11-16','Local')
 assert.equal(await importNotes(parseBackup(legacy())),0)
 assert.equal((await readNotes())[0].text,'Local')
 assert.equal(await importNotes(parseBackup(legacy()),true),1)
 const backup=await exportBackup()
 assert.equal(backup.notes[0].text,'Imported')
 assert.deepEqual(backup.provenance,{version:1,storage:'local',account:null,serviceEpoch:null,cursor:null})
 const {provenance: _provenance,...oldBackup}=backup
 assert.deepEqual(parseBackup(oldBackup),parseBackup(backup))
 assert.ok(backup.history.some(note=>note.text==='Local'))
 assert.equal(backup.outbox.length,2)
 const snapshot=parseBackup(backup)
 assert.equal(await importNotes(snapshot),0)
 assert.equal((await exportBackup()).outbox.length,2)
})
test('bad backup records are rejected before any write',async()=>{
 const before=await exportBackup()
 const invalid=[{...legacy(),app:'other'},{...legacy(),version:2},legacy('x','2026-02-30'),legacy('x'.repeat(20001)),legacy(' ')]
 for(const input of invalid)assert.throws(()=>parseBackup(input))
 const duplicate=legacy();duplicate.notes.push(duplicate.notes[0]);assert.throws(()=>parseBackup(duplicate))
 const timestamp=legacy();timestamp.notes[0].updatedAt='bad';assert.throws(()=>parseBackup(timestamp))
 assert.deepEqual((await exportBackup()).notes,before.notes)
})
test('version collisions roll back the whole import transaction',async()=>{
 const before=await exportBackup(),original=before.notes[0]
 const fresh=parseBackup(legacy('New','2026-11-17'))
 fresh.history.push({...original,text:'Conflicting operation'})
 await assert.rejects(importNotes(fresh,true))
 const after=await exportBackup()
 assert.deepEqual(after.notes,before.notes)
 assert.deepEqual(after.history,before.history)
 assert.deepEqual(after.outbox,before.outbox)
})
test('Calendar182 restore preserves deleted records and history without replaying the source queue',async()=>{
 await saveNote('2026-11-18','Before delete')
 await saveNote('2026-11-18','',true)
 const backup=await exportBackup()
 await saveNote('2026-11-18','New local value')
 const before=await exportBackup()
 const imported=await importNotes(parseBackup(backup),true)
 const after=await exportBackup()
 assert.ok(after.notes.find(note=>note.date==='2026-11-18')?.deleted)
 assert.ok(after.history.some(note=>note.text==='Before delete'))
 assert.ok(after.history.some(note=>note.text==='New local value'))
 assert.equal(after.outbox.length,before.outbox.length+imported)
})

test('merge appends different text, retains history, skips repeats and ignores deletions',async()=>{
 const date='2027-01-12';await saveNote(date,'Existing note')
 const data=parseBackup(legacy('Imported part',date))
 assert.equal(await importNotes(data,'merge'),1)
 const merged=(await readNotes()).find(note=>note.date===date)!
 assert.equal(merged.text,'Existing note\n\n--- Imported note ---\n\nImported part')
 assert.ok((await exportBackup()).history.some(note=>note.date===date&&note.text==='Existing note'))
 assert.equal(await importNotes(data,'merge'),0)
 const deletion={...data.notes[0],text:'',deleted:true,operationId:'merge-deletion'}
 assert.equal(await importNotes({notes:[deletion],history:[]},'merge'),0)
 assert.equal((await readNotes()).find(note=>note.date===date)?.text,merged.text)
 const fresh=parseBackup(legacy('Fresh note','2027-01-13'))
 assert.equal(await importNotes(fresh,'merge'),1)
 await saveNote('2027-01-14','Old');await saveNote('2027-01-14','',true)
 assert.equal(await importNotes(parseBackup(legacy('Restored','2027-01-14')),'merge'),1)
})
test('oversized merge rolls back every note, history and outbox change',async()=>{
 await saveNote('2027-01-15','a'.repeat(15000));const before=await exportBackup()
 const data=parseBackup(legacy('b'.repeat(6000),'2027-01-15'))
 data.notes.unshift(parseBackup(legacy('Must roll back','2027-01-16')).notes[0])
 await assert.rejects(importNotes(data,'merge'),/exceeds 20,000/)
 const after=await exportBackup();assert.deepEqual(after.notes,before.notes);assert.deepEqual(after.history,before.history);assert.deepEqual(after.outbox,before.outbox)
})


test('matching synchronized versions tolerate device-local timestamp differences',async()=>{
 await saveNote('2027-02-12','Same synchronized content')
 const before=await exportBackup(),original=before.notes.find(note=>note.date==='2027-02-12')!
 const incoming={...original,createdAt:'2020-01-01T12:00:00Z',updatedAt:'2020-01-02T12:00:00Z'}
 const fresh=parseBackup(legacy('New from backup','2027-02-13'))
 fresh.history.push(incoming)
 assert.equal(await importNotes(fresh,'keep'),1)
 const after=await exportBackup()
 assert.deepEqual(after.notes.find(note=>note.date===original.date),original)
 assert.equal(after.notes.find(note=>note.date==='2027-02-13')?.text,'New from backup')
})
