import type {Note} from './notes'
import {splitNoteTitle} from './noteTitle.ts'
export interface EntryV2 {entryId:string;date:string;title:string;body:string;time:null;deleted:boolean;createdAt:string;updatedAt:string;legacyText:string}
export interface LegacyEntryVersion extends EntryV2 {operationId:string;legacyRevision?:number}
export interface EntryMigrationPlan {version:2;scope:string;entries:EntryV2[];history:LegacyEntryVersion[];pending:LegacyEntryVersion[]}
/** IDs are unique within the authenticated owner partition, NOT globally.
 * The service derives the owner from the session; callers cannot choose it.
 */
export function legacyEntryId(date:string){
 const parsed=new Date(`${date}T12:00:00Z`)
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date||date<'1901-01-01'||date>'2100-12-31')throw Error('Invalid legacy entry date.')
 return `legacy:${date}`
}
/** Pure planning only: never writes IndexedDB, submits operations or changes accounts. */
export function planEntryMigration(scope:string,current:Note[],history:Note[],pending:Note[]):EntryMigrationPlan{
 if(!scope)throw Error('Migration requires an explicit workspace scope.')
 function entry(note:Note):EntryV2{
  const entryId=legacyEntryId(note.date)
  if(typeof note.text!=='string'||note.text.length>20000||typeof note.deleted!=='boolean'||(note.deleted?note.text!=='':!note.text.trim())||![note.createdAt,note.updatedAt].every(time=>Number.isFinite(Date.parse(time))))throw Error('Invalid legacy note.')
  const {title,body}=splitNoteTitle(note.text)
  return {entryId,date:note.date,title,body,time:null,deleted:note.deleted,createdAt:note.createdAt,updatedAt:note.updatedAt,legacyText:note.text}
 }
 const versions=new Map<string,LegacyEntryVersion>()
 function version(note:Note){
  if(typeof note.operationId!=='string'||!note.operationId||note.operationId.length>128)throw Error('Invalid legacy operation.')
  const value={...entry(note),operationId:`legacy-op:${note.operationId}`,...(note.revision!==undefined?{legacyRevision:note.revision}:{})}
  const previous=versions.get(value.operationId)
  if(previous&&(previous.date!==value.date||previous.legacyText!==value.legacyText||previous.deleted!==value.deleted))throw Error('Conflicting legacy operation content.')
  if(!previous)versions.set(value.operationId,value)
  return previous||value
 }
 if(new Set(current.map(note=>note.date)).size!==current.length)throw Error('Duplicate current daily notes.')
 // Prefer current local metadata for repeated operation IDs; never invent timestamps.
 for(const note of [...current,...history,...pending])version(note)
 const pendingIds=new Set<string>(),queue:LegacyEntryVersion[]=[]
 for(const note of pending){const value=version(note);if(!pendingIds.has(value.operationId)){pendingIds.add(value.operationId);queue.push(value)}}
 return {version:2,scope,entries:current.map(entry),history:[...versions.values()],pending:queue}
}
