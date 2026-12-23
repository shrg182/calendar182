import 'fake-indexeddb/auto'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {splitNoteTitle,composeNoteTitle} from '../src/noteTitle.ts'
import {saveNotes,readNotes,exportBackup,parseBackup,importNotes,readNoteHistory,configureComputerStorage,syncSnapshot,applyChanges} from '../src/notes.ts'
configureComputerStorage('note-title-fixture')
test('title convention retains plain and Markdown notes, Unicode, limits and title-only notes',()=>{
 assert.deepEqual(splitNoteTitle('Existing plain note'),{title:'',body:'Existing plain note'})
 assert.deepEqual(splitNoteTitle('# 标题\r\n\r\n正文'),{title:'标题',body:'正文'})
 const value=composeNoteTitle('Test 标题','Body\n# another heading');assert.deepEqual(splitNoteTitle(value),{title:'Test 标题',body:'Body\n# another heading'})
 assert.deepEqual(splitNoteTitle(composeNoteTitle('Title only','')),{title:'Title only',body:''})
 assert.equal(composeNoteTitle('','Existing plain note'),'Existing plain note')
 assert.throws(()=>composeNoteTitle('a'.repeat(121),'body'));assert.throws(()=>composeNoteTitle('a\nb','body'));assert.throws(()=>composeNoteTitle('Title','b'.repeat(20000)))
 assert.equal(composeNoteTitle('T','b'.repeat(19995)).length,20000)
})
test('titles survive saved history, backup/import, merge and sync payload/download as plain text',async()=>{
 const date='2026-12-22',first=composeNoteTitle('First title','Original body'),next=composeNoteTitle('Updated title','Updated body')
 await saveNotes({[date]:first});await saveNotes({[date]:next})
 assert.equal((await readNotes())[0].text,next);assert.ok((await readNoteHistory(date)).some(note=>note.text===first))
 const backup=await exportBackup(),parsed=parseBackup(backup);assert.equal(parsed.notes[0].text,next)
 await saveNotes({[date]:'Changed'});await importNotes(parsed,'replace');assert.equal((await readNotes())[0].text,next)
 assert.equal(await importNotes(parsed,'merge'),0)
 const snapshot=await syncSnapshot('title-epoch');assert.ok(snapshot.pending.some(note=>note.text===next))
 await applyChanges({epoch:'title-epoch',cursor:1,hasMore:false,changes:[{id:'remote-title',date:'2026-12-23',text:first,deleted:false,revision:1}]},'title-epoch')
 assert.equal((await readNotes()).find(note=>note.date==='2026-12-23')?.text,first)
})
