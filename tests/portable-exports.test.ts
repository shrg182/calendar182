import {test} from 'node:test'
import assert from 'node:assert/strict'
import {nextExportBoundary} from '../src/portableSchedule.ts'
import {parseBackup} from '../src/notes.ts'
import {createShenshaBackup,parseShenshaBackup} from '../src/shenshaBackup.ts'
import {emptySettings} from '../src/shensha.ts'
import {spawnSync} from 'node:child_process'

test('portable schedule boundaries follow saved zones through leap years, DST, quarters and years',()=>{
 for(const [now,frequency,zone,expected] of [
  ['2028-02-29T12:00:00Z','monthly','America/Detroit','2028-03-01T05:00:00.000Z'],
  ['2026-03-31T12:00:00Z','quarterly','America/Detroit','2026-04-01T04:00:00.000Z'],
  ['2026-12-31T12:00:00Z','yearly','Asia/Shanghai','2026-12-31T16:00:00.000Z'],
 ] as const)assert.equal(nextExportBoundary(new Date(now),frequency,zone),expected)
})

test('Python portable archive imports notes/deletions/history and saved settings into an isolated browser store',async()=>{
 const generated=spawnSync('python3',['-c',`
import sys,tempfile,json
from pathlib import Path
from datetime import datetime,timezone
sys.path.insert(0,'prototype/sync')
from server import Store
from portable_exports import capture
from test_shensha import op
with tempfile.TemporaryDirectory() as directory:
 source=Path(directory)/'sync.sqlite3';store=Store(source)
 for number,text,deleted in [(1,'first',False),(2,'',True)]:
  store.write('a',dict(id='test-operation-%08d'%number,date='2026-12-02',text=text,deleted=deleted))
 store.write('b',dict(id='test-operation-private',date='2026-12-02',text='PRIVATE',deleted=False))
 store.write_shensha('a',op(1,zone='America/Detroit'))
 print(json.dumps(capture(source,'a',datetime.now(timezone.utc))))
 `],{encoding:'utf8'})
 assert.equal(generated.status,0,generated.stderr)
 const archive=JSON.parse(generated.stdout),notes=parseBackup(archive),settings=parseShenshaBackup(generated.stdout)
 assert.equal(notes.notes.length,1);assert.equal(notes.notes[0].deleted,true);assert.ok(notes.history.some(n=>n.text==='first'))
 assert.equal(settings.settings.zone,'America/Detroit');assert.equal(generated.stdout.includes('PRIVATE'),false)
 const {indexedDB}=await import('fake-indexeddb');Object.assign(globalThis,{indexedDB})
 const {configureComputerStorage,importNotes,readNotes,readNoteHistory,syncSnapshot}=await import('../src/notes.ts')
 configureComputerStorage('portable-restore-test')
 await importNotes(notes,false)
 assert.equal((await readNotes())[0].deleted,true);assert.ok((await readNoteHistory('2026-12-02')).some(n=>n.text==='first'))
 const pending=(await syncSnapshot('isolated-restore-epoch')).pending
 assert.equal(pending.length,1);assert.notEqual(pending[0].operationId,notes.notes[0].operationId)
})

test('portable import refuses unsupported envelopes and missing settings',()=>{
 const value={format:'calendar182-portable',version:2,settingsBackup:createShenshaBackup(emptySettings())}
 assert.throws(()=>parseBackup(value));assert.throws(()=>parseShenshaBackup(JSON.stringify(value)))
 assert.throws(()=>parseShenshaBackup(JSON.stringify({...value,version:1,settingsBackup:null})))
})
