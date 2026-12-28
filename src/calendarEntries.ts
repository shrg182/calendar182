import type {EntryV2} from './entryMigration'
import type {Note} from './notes'
import {splitNoteTitle} from './noteTitle.ts'
/** Keep the original daily note visible until its own entry has been saved. */
export function calendarEntries(date:string,entries:EntryV2[],legacy?:Note):EntryV2[]{
 const rows=entries.filter(entry=>entry.date===date)
 if(legacy&&!legacy.deleted&&!rows.some(entry=>entry.entryId==='legacy:'+date))rows.push({entryId:'legacy:'+date,date,...splitNoteTitle(legacy.text),time:null,deleted:false,createdAt:legacy.createdAt,updatedAt:legacy.updatedAt,legacyText:legacy.text})
 return rows.filter(entry=>!entry.deleted).sort((a,b)=>a.createdAt.localeCompare(b.createdAt)||a.entryId.localeCompare(b.entryId))
}
