import type {EntryV2} from './entryMigration.ts'
import type {EntryOperation} from './entryStore.ts'
import {EntryStore} from './entryStore.ts'
export interface EntryArchive {format:'calendar182-entries';version:2;entries:EntryV2[];history:EntryOperation[]}
function entry(value:unknown):EntryV2{
 const e=value as EntryV2,d=typeof e?.date==='string'?new Date(e.date+'T12:00:00Z'):null
 if(!e||!d||!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==e.date||e.date<'1901-01-01'||e.date>'2100-12-31'||typeof e.entryId!=='string'||!/^((entry:[a-f0-9-]{36})|(legacy:\d{4}-\d{2}-\d{2}))$/.test(e.entryId)||typeof e.title!=='string'||e.title.length>120||/[\r\n]/.test(e.title)||typeof e.body!=='string'||e.body.length+(e.title?e.title.length+4:0)>20000||typeof e.deleted!=='boolean'||e.time!==null||![e.createdAt,e.updatedAt].every(t=>typeof t==='string'&&Number.isFinite(Date.parse(t)))||(e.deleted?Boolean(e.title||e.body):!(e.title+e.body).trim()))throw Error('Invalid multiple-entry backup. Nothing was imported.')
 return {...e,legacyText:typeof e.legacyText==='string'?e.legacyText:''}
}
export function parseEntryArchive(raw:unknown):EntryArchive{
 const a=raw as EntryArchive
 if(a?.format!=='calendar182-entries'||a.version!==2||!Array.isArray(a.entries)||!Array.isArray(a.history)||a.entries.length>100000||a.history.length>100000)throw Error('Unsupported multiple-entry backup.')
 const entries=a.entries.map(entry)
 if(new Set(entries.map(e=>e.entryId)).size!==entries.length)throw Error('Duplicate entry IDs in backup.')
 const history=a.history.map(row=>{if(typeof row?.id!=='string'||!row.id||row.id.length>128)throw Error('Invalid entry history.');return {id:row.id,entry:entry(row.entry)}})
 return {format:'calendar182-entries',version:2,entries,history}
}
export async function exportEntryArchive(scope:string):Promise<EntryArchive>{const store=new EntryStore(scope);return {format:'calendar182-entries',version:2,entries:await store.list(),history:await store.history()}}
export async function importEntryArchive(scope:string,archive:EntryArchive,mode:'keep'|'replace'|'merge'){
 const valid=parseEntryArchive(archive),store=new EntryStore(scope),existing=new Map((await store.list()).map(e=>[e.entryId,e])),changed:EntryV2[]=[]
 for(const incoming of valid.entries){const previous=existing.get(incoming.entryId);if(previous&&JSON.stringify(previous)===JSON.stringify(incoming))continue;if(previous&&mode==='keep')continue
  let next=incoming
  if(previous&&mode==='merge'){
   if(incoming.deleted)continue
   if(!previous.deleted){const body=[previous.body,incoming.body].filter(Boolean);next={...previous,title:previous.title||incoming.title,body:previous.body.includes(incoming.body)?previous.body:body.join('\n\n'),updatedAt:new Date().toISOString()}}
  }
  changed.push(next)
 }
 await store.restoreBackup(changed,valid.history)
 return changed.length
}
