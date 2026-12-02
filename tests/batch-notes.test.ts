import 'fake-indexeddb/auto'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {saveNotes,exportBackup,readNotes} from '../src/notes.ts'

test('a week saves atomically, cleared notes retain history, unchanged/blank dates do not enqueue',async()=>{
  const week=Object.fromEntries(Array.from({length:7},(_,index)=>[`2026-12-0${index+1}`,`Plan ${index+1}`]))
  assert.equal((await saveNotes(week)).length,7)
  const original=await exportBackup()
  const put=IDBObjectStore.prototype.put
  let writes=0
  IDBObjectStore.prototype.put=function(...args:Parameters<IDBObjectStore['put']>){
    const request=put.apply(this,args)
    if(this.name==='outbox'&&++writes===2)request.addEventListener('success',()=>this.transaction.abort())
    return request
  }
  try{await assert.rejects(saveNotes({'2026-12-01':'Changed Monday','2026-12-02':'Changed Tuesday'}))}
  finally{IDBObjectStore.prototype.put=put}
  const failed=await exportBackup()
  assert.deepEqual(failed.notes,original.notes)
  assert.deepEqual(failed.outbox,original.outbox)
  assert.deepEqual(failed.history,original.history)
  assert.equal((await saveNotes({'2026-12-01':'Changed Monday','2026-12-02':'  ','2026-12-08':''})).length,2)
  const result=await exportBackup()
  assert.equal(result.outbox.length,9)
  assert.equal(result.history.length,2)
  assert.equal((await readNotes()).find(note=>note.date==='2026-12-02')?.deleted,true)
  assert.equal((await saveNotes({'2026-12-01':'Changed Monday','2026-12-02':'','2026-12-08':'  '})).length,0)
  await assert.rejects(saveNotes({'2026-12-01':'Would change','bad':'invalid'}))
  assert.deepEqual((await exportBackup()).notes,result.notes)
})
