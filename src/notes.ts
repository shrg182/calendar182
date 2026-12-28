import {exportEntryArchive,parseEntryArchive,type EntryArchive} from './entryBackup.ts'
import {notifyStorage,subscribeStorage} from './storageSignals.ts'
import type {StorageChange} from './storageSignals.ts'
export interface Note {date:string;text:string;createdAt:string;updatedAt:string;deleted:boolean;operationId:string;revision?:number}
let database: Promise<IDBDatabase>|undefined
let databaseName='calendar182.notes.v1'
let staging=false
let cloudAccount:string|null=null
export function configureLocalTestStorage(){
 const name='calendar182.test-profile-01.v1'
 if(database&&databaseName!==name)throw Error('Reload before changing workspaces. Existing notes are retained.')
 databaseName=name;staging=false;cloudAccount=null
}
export function storageScope(){return databaseName}
export function subscribeNoteChanges(listener:(kind:StorageChange,external:boolean)=>void){return subscribeStorage(databaseName,listener)}
export function notifySessionChanged(){notifyStorage(databaseName,'session')}
export function configureComputerStorage(account:string){
  const name=`calendar182.computer-staging.v1:${account}`
  if(database && databaseName!==name)throw new Error('Reload before changing accounts. Local notes are retained.')
  databaseName=name;staging=true
}
export function configureCloudStorage(account:string,service:string){
  if(!/^(github-[1-9][0-9]{0,19}|c182-[a-f0-9]{64})$/.test(account))throw Error('Invalid cloud account.')
  const name=`calendar182.sqlitecloud.v1:${encodeURIComponent(new URL(service).origin)}:${account}`
  if(database&&databaseName!==name)throw Error('Reload before changing cloud accounts. Local notes are retained.')
  databaseName=name;staging=true;cloudAccount=account
}
function makeOperationId(){
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('')
}
function open():Promise<IDBDatabase>{
  if(!database) database=new Promise((resolve,reject)=>{
    const request=indexedDB.open(databaseName,1)
    request.onupgradeneeded=()=>{
      const db=request.result
      db.createObjectStore('notes',{keyPath:'date'})
      db.createObjectStore('history',{keyPath:'operationId'})
      db.createObjectStore('outbox',{keyPath:'sequence',autoIncrement:true}).createIndex('operationId','operationId',{unique:true})
      if(staging)db.createObjectStore('meta',{keyPath:'key'})
    }
    request.onerror=()=>{database=undefined;reject(request.error)}
    request.onblocked=()=>{database=undefined;reject(new Error('Close other Calendar tabs and retry.'))}
    request.onsuccess=()=>{request.result.onversionchange=()=>{request.result.close();database=undefined};resolve(request.result)}
  })
  return database
}
export async function readNotes():Promise<Note[]>{
  const db=await open()
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('notes','readonly'),request=tx.objectStore('notes').getAll()
    tx.oncomplete=()=>resolve(request.result)
    tx.onabort=()=>reject(tx.error || new Error('Could not read notes.'))
  })
}
export async function saveNote(date:string,text:string,deleted=false):Promise<Note>{
  const parsed=new Date(`${date}T12:00:00Z`)
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date||date<'1901-01-01'||date>'2100-12-31') throw new Error('Invalid note date.')
  if(text.length>20000||(!deleted&&!text.trim())) throw new Error('Enter a note of up to 20,000 characters.')
  const db=await open()
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(['notes','history','outbox'],'readwrite')
    const notes=tx.objectStore('notes'),request=notes.get(date)
    let note:Note
    request.onsuccess=()=>{
      const previous=request.result as Note|undefined
      const now=new Date().toISOString()
      note={date,text:deleted?'':text,createdAt:previous?.createdAt||now,updatedAt:now,deleted,operationId:makeOperationId()}
      if(previous) tx.objectStore('history').put(previous)
      notes.put(note)
      // Durable operations are consumed only by the isolated computer build.
      tx.objectStore('outbox').put(note)
    }
    tx.oncomplete=()=>{notifyStorage(databaseName,'saved');resolve(note)}
    tx.onabort=()=>reject(tx.error||new Error('Could not save. Your draft is still available.'))
  })
}
/** Commit all changed dates together, including deletion/history/outbox entries. */
export async function saveNotes(updates:Record<string,string>):Promise<Note[]>{
  const entries=Object.entries(updates)
  for(const [date,text] of entries){
    const parsed=new Date(`${date}T12:00:00Z`)
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date||date<'1901-01-01'||date>'2100-12-31')throw new Error('Invalid note date.')
    if(typeof text!=='string'||text.length>20000)throw new Error('Enter a note of up to 20,000 characters.')
  }
  if(!entries.length)return []
  const db=await open()
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(['notes','history','outbox'],'readwrite'),saved:Note[]=[]
    const notes=tx.objectStore('notes')
    for(const [date,text] of entries){
      const request=notes.get(date)
      request.onsuccess=()=>{
        const previous=request.result as Note|undefined
        const deleted=!text.trim()
        if(deleted?(!previous||previous.deleted):previous&&!previous.deleted&&previous.text===text)return
        const now=new Date().toISOString()
        const note:Note={date,text:deleted?'':text,deleted,createdAt:previous?.createdAt||now,updatedAt:now,operationId:makeOperationId()}
        if(previous)tx.objectStore('history').put(previous)
        notes.put(note);tx.objectStore('outbox').put(note);saved.push(note)
      }
    }
    tx.oncomplete=()=>{if(saved.length)notifyStorage(databaseName,'saved');resolve(saved)}
    tx.onabort=()=>reject(tx.error||new Error('Could not save. Your drafts are still available.'))
  })
}
export interface BackupProvenance {
  version:1; storage:'local'|'computer'|'sqlitecloud'; account:string|null; serviceEpoch:string|null; cursor:number|null
}
export async function exportBackup(){
  const db=await open()
  const backup=await new Promise<{app:string;version:number;exportedAt:string;notes:Note[];history:Note[];outbox:Note[];provenance:BackupProvenance}>((resolve,reject)=>{
    const tx=db.transaction(staging?['notes','history','outbox','meta']:['notes','history','outbox'],'readonly')
    const notes=tx.objectStore('notes').getAll(),history=tx.objectStore('history').getAll(),outbox=tx.objectStore('outbox').getAll()
    const sync=staging?tx.objectStore('meta').get('sync'):null
    tx.oncomplete=()=>{
      const meta=sync?.result as SyncMeta|undefined
      const provenance:BackupProvenance={version:1,storage:cloudAccount?'sqlitecloud':staging?'computer':'local',
        account:cloudAccount||(staging?databaseName.slice('calendar182.computer-staging.v1:'.length):null),
        serviceEpoch:meta?.epoch??null,cursor:meta?.cursor??null}
      resolve({app:'calendar182',version:1,exportedAt:new Date().toISOString(),notes:notes.result,history:history.result,outbox:outbox.result,provenance})
    }
    tx.onabort=()=>reject(tx.error||new Error('Could not export backup.'))
  })
  return typeof location!=='undefined'&&new URLSearchParams(location.search).get('entryTrial')==='1'?{...backup,entriesBackup:await exportEntryArchive(storageScope())}:backup
}

export interface ImportData {notes:Note[];history:Note[];entriesBackup?:EntryArchive}
function object(value:unknown):Record<string,unknown>{
  if(!value || typeof value!=='object' || Array.isArray(value))throw new Error('Invalid backup record.')
  return value as Record<string,unknown>
}
export function parseBackup(value:unknown):ImportData{
  const envelope=object(value)
  if(envelope.format==='calendar182-entries')return {notes:[],history:[],entriesBackup:parseEntryArchive(envelope)}
  if(envelope.format==='calendar182-portable'&&envelope.version!==1)throw new Error('Unsupported portable archive version.')
  const data=object(envelope.format==='calendar182-portable'?envelope.notesBackup:value),legacy=data.app==='daymark'
  if((!legacy && data.app!=='calendar182')||data.version!==1||!Array.isArray(data.notes))throw new Error('Choose a Calendar182 or Daymark version 1 backup.')
  function records(raw:unknown):Note[]{
    if(!Array.isArray(raw)||raw.length>100000)throw new Error('Invalid or oversized backup.')
    return raw.map(value=>{
      const item=object(value)
      const date=item.date,text=item.text,deleted=legacy?false:item.deleted
      if(typeof date!=='string'||typeof text!=='string'||typeof deleted!=='boolean')throw new Error('Invalid note.')
      const parsed=new Date(`${date}T12:00:00Z`)
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date||date<'1901-01-01'||date>'2100-12-31')throw new Error('Invalid note date.')
      if(text.length>20000||(!deleted&&!text.trim())||(deleted&&text!==''))throw new Error('Invalid note text.')
      if(typeof item.createdAt!=='string'||typeof item.updatedAt!=='string'||!Number.isFinite(Date.parse(item.createdAt))||!Number.isFinite(Date.parse(item.updatedAt)))throw new Error('Invalid note timestamp.')
      const operationId=legacy?makeOperationId():item.operationId
      if(typeof operationId!=='string'||!operationId.length||operationId.length>128)throw new Error('Invalid operation ID.')
      return {date,text,deleted,createdAt:item.createdAt,updatedAt:item.updatedAt,operationId}
    })
  }
  const notes=records(data.notes)
  if(new Set(notes.map(note=>note.date)).size!==notes.length)throw new Error('Duplicate note dates. Nothing was imported.')
  const history=legacy?[]:[...records(data.history),...records(data.outbox)]
  const versions=new Map<string,Note>()
  for(const note of [...notes,...history]){
    const prior=versions.get(note.operationId)
    if(prior&&JSON.stringify(prior)!==JSON.stringify(note))throw new Error('Conflicting backup versions.')
    versions.set(note.operationId,note)
  }
  return {notes,history:[...versions.values()],...(data.entriesBackup?{entriesBackup:parseEntryArchive(data.entriesBackup)}:{})}
}
export type ImportMode='keep'|'replace'|'merge'
export function mergeImportedNote(previous:Note|undefined,imported:Note):{action:'added'|'merged'|'unchanged';note:Note|undefined}{
 if(imported.deleted)return {action:'unchanged',note:undefined}
 if(!previous||previous.deleted)return {action:'added',note:imported}
 if(previous.text.includes(imported.text))return {action:'unchanged',note:undefined}
 const text=previous.text+'\n\n--- Imported note ---\n\n'+imported.text
 if(text.length>20000)throw new Error(`Merged note for ${imported.date} exceeds 20,000 characters. Shorten it before importing. Nothing was imported.`)
 return {action:'merged',note:{...imported,text,createdAt:previous.createdAt}}
}
export async function importNotes(data:ImportData,mode:ImportMode|boolean=false):Promise<number>{
  const db=await open()
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(['notes','history','outbox'],'readwrite')
    const notes=tx.objectStore('notes'),history=tx.objectStore('history'),outbox=tx.objectStore('outbox')
    const existingHistory=history.getAll(),existingNotes=notes.getAll()
    let count=0
    let importError:Error|undefined
    existingNotes.onsuccess=()=>{
      const current=new Map<string,Note>(existingNotes.result.map((note:Note)=>[note.date,note]))
      const versions=new Map<string,Note>([...existingHistory.result,...existingNotes.result].map((note:Note)=>[note.operationId,note]))
      for(const imported of data.history){
        const old=versions.get(imported.operationId)
        // Sync reconstructs local timestamps; identical operation content can
        // legitimately have different timestamps on another device.
        if(old){
          if(old.date!==imported.date||old.text!==imported.text||old.deleted!==imported.deleted){importError=new Error(`Backup history conflicts with a saved version for ${imported.date}. No changes were saved. Keep both backups for review.`);tx.abort();return}
          continue // Retain the local version's timestamps and revision.
        }
        history.put(imported)
      }
      for(const imported of data.notes){
        const previous=current.get(imported.date)
        let source=imported
        if(mode==='merge'){
          try{const merged=mergeImportedNote(previous,imported);if(!merged.note)continue;source=merged.note}
          catch(error){importError=error as Error;tx.abort();return}
        }else if(previous&&mode!==true&&mode!=='replace')continue
        if(previous)history.put(previous)
        const note={...source,operationId:makeOperationId(),revision:undefined,updatedAt:new Date().toISOString()}
        notes.put(note);outbox.put(note);count++
      }
    }
    tx.oncomplete=()=>{notifyStorage(databaseName,'saved');resolve(count)}
    tx.onabort=()=>reject(importError||tx.error||new Error('Import cancelled. No changes were saved.'))
  })
}

export async function readNoteHistory(date:string):Promise<Note[]>{
  const db=await open()
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('history','readonly'),request=tx.objectStore('history').getAll()
    tx.oncomplete=()=>resolve((request.result as Note[]).filter(note=>note.date===date&&!note.deleted).sort((a,b)=>(b.revision??Number.MAX_SAFE_INTEGER)-(a.revision??Number.MAX_SAFE_INTEGER)||b.updatedAt.localeCompare(a.updatedAt)))
    tx.onabort=()=>reject(tx.error||new Error('Could not read note history.'))
  })
}

export interface RemoteNote {id:string;date:string;text:string;deleted:boolean;revision:number}
export interface ChangePage {epoch:string;cursor:number;hasMore:boolean;changes:RemoteNote[]}
interface PendingNote extends Note {sequence:number}
interface SyncMeta {key:'sync';epoch:string;cursor:number}
function requireStaging(){if(!staging)throw new Error('Computer sync requires the isolated staging database.')}
export async function readComputerSyncEnabled():Promise<boolean>{
  requireStaging()
  const db=await open()
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('meta','readonly'),request=tx.objectStore('meta').get('sync-enabled')
    tx.oncomplete=()=>resolve(request.result?.enabled!==false)
    tx.onabort=()=>reject(tx.error||new Error('Could not load storage selection.'))
  })
}
export async function writeComputerSyncEnabled(enabled:boolean):Promise<void>{
  requireStaging()
  const db=await open()
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('meta','readwrite')
    tx.objectStore('meta').put({key:'sync-enabled',enabled})
    tx.oncomplete=()=>{notifyStorage(databaseName,'mode');resolve()}
    tx.onabort=()=>reject(tx.error||new Error('Could not save storage selection.'))
  })
}
export async function syncSnapshot(epoch:string){
  requireStaging()
  const db=await open()
  return new Promise<{pending:PendingNote[];cursor:number}>((resolve,reject)=>{
    const tx=db.transaction(['meta','outbox'],'readwrite')
    const meta=tx.objectStore('meta').get('sync'),pending=tx.objectStore('outbox').getAll()
    let cursor=0,mismatch=false
    meta.onsuccess=()=>{
      const saved=meta.result as SyncMeta|undefined
      if(saved && saved.epoch!==epoch){mismatch=true;tx.abort();return}
      cursor=saved?.cursor||0
      if(!saved)tx.objectStore('meta').put({key:'sync',epoch,cursor})
    }
    tx.oncomplete=()=>resolve({pending:pending.result,cursor})
    tx.onabort=()=>reject(new Error(mismatch?'Service identity changed. Export your staging backup before continuing.':'Could not read pending changes.'))
  })
}
export async function acknowledgeOperation(operation:PendingNote){
  requireStaging()
  const db=await open()
  return new Promise<void>((resolve,reject)=>{
    const tx=db.transaction('outbox','readwrite'),store=tx.objectStore('outbox'),request=store.get(operation.sequence)
    request.onsuccess=()=>{if(request.result?.operationId===operation.operationId)store.delete(operation.sequence)}
    tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error||new Error('Could not acknowledge operation.'))
  })
}
export async function applyChanges(page:ChangePage,epoch:string){
  requireStaging()
  if(page.epoch!==epoch)throw new Error('Service identity changed. Preserve your local notes.')
  const db=await open()
  return new Promise<void>((resolve,reject)=>{
    const tx=db.transaction(['notes','history','outbox','meta'],'readwrite')
    const meta=tx.objectStore('meta').get('sync'),pending=tx.objectStore('outbox').getAll()
    pending.onsuccess=()=>{
      const saved=meta.result as SyncMeta|undefined
      if(!saved || saved.epoch!==epoch){tx.abort();return}
      // Another tab may already have committed a newer complete page.
      if(page.cursor<saved.cursor)return
      const dates=new Set((pending.result as PendingNote[]).map(note=>note.date))
      const history=tx.objectStore('history'),notes=tx.objectStore('notes')
      for(const record of page.changes){
        const old=history.get(record.id)
        old.onsuccess=()=>{
          const now=new Date().toISOString()
          const note:Note={date:record.date,text:record.text,deleted:record.deleted,operationId:record.id,revision:record.revision,createdAt:old.result?.createdAt||now,updatedAt:old.result?.updatedAt||now}
          history.put(note)
          if(!dates.has(note.date))notes.put(note)
        }
      }
      tx.objectStore('meta').put({key:'sync',epoch,cursor:page.cursor})
    }
    tx.oncomplete=()=>{if(page.changes.length)notifyStorage(databaseName,'notes');resolve()};tx.onabort=()=>reject(tx.error||new Error('Could not apply changes; cursor was retained.'))
  })
}
