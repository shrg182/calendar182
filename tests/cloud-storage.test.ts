import 'fake-indexeddb/auto'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {configureCloudStorage,configureComputerStorage,saveNotes,storageScope,exportBackup,syncSnapshot,applyChanges,acknowledgeOperation,readNotes} from '../src/notes.ts'

test('cloud workspace isolates provider/account, retains queue/history and exports truthful provenance',async()=>{
 configureCloudStorage('github-101','https://sync.example')
 assert.equal(storageScope(),'calendar182.sqlitecloud.v1:https%3A%2F%2Fsync.example:github-101')
 await syncSnapshot('cloud-epoch')
 await saveNotes({'2026-12-02':'queued offline'})
 const old=(await syncSnapshot('cloud-epoch')).pending[0]
 await saveNotes({'2026-12-02':'newer offline edit'})
 await acknowledgeOperation(old)
 await applyChanges({epoch:'cloud-epoch',cursor:1,hasMore:false,changes:[{id:'remote-operation-0001',date:'2026-12-02',text:'remote saved',deleted:false,revision:1}]},'cloud-epoch')
 assert.equal((await readNotes())[0].text,'newer offline edit')
 assert.equal((await syncSnapshot('cloud-epoch')).pending.length,1)
 const backup=await exportBackup()
 assert.deepEqual(backup.provenance,{version:1,storage:'sqlitecloud',account:'github-101',serviceEpoch:'cloud-epoch',cursor:1})
 assert.ok(backup.history.some(note=>note.text==='remote saved'))
 assert.throws(()=>configureCloudStorage('github-202','https://sync.example'),/Reload/)
 assert.throws(()=>configureCloudStorage('github-101','https://different.example'),/Reload/)
 assert.throws(()=>configureComputerStorage('account-a'),/Reload/)
 assert.throws(()=>configureCloudStorage('bad-account','https://sync.example'),/Invalid/)
})
