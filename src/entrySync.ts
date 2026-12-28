import {EntryStore} from './entryStore.ts'
import type {EntryV2} from './entryMigration.ts'
type Api=(path:string,body?:unknown)=>Promise<unknown>
function record(raw:unknown){
 const row=raw as {id:string;revision:number;entry:EntryV2},e=row?.entry
 const date=e&&typeof e.date==='string'?new Date(e.date+'T12:00:00Z'):null
 if(!date||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==e.date||e.date<'1901-01-01'||e.date>'2100-12-31'||!/^((entry:[a-f0-9-]{36})|(legacy:\d{4}-\d{2}-\d{2}))$/.test(e.entryId)||typeof e.title!=='string'||typeof e.body!=='string'||/[\r\n]/.test(e.title)||e.body.length+(e.title?e.title.length+4:0)>20000||e.time!==null||![e.createdAt,e.updatedAt].every(time=>typeof time==='string'&&Number.isFinite(Date.parse(time)))||(e.deleted?(e.title!==''||e.body!==''):!(e.title+e.body).trim()))throw Error('Invalid entry content.')
 if(!row||typeof row.id!=='string'||!Number.isSafeInteger(row.revision)||row.revision<1||!e||typeof e.entryId!=='string'||typeof e.date!=='string'||typeof e.title!=='string'||e.title.length>120||typeof e.body!=='string'||e.body.length>20000||typeof e.deleted!=='boolean')throw Error('Invalid entry response; pending data retained.')
 return {...row,entry:{...e,legacyText:e.legacyText||''}}
}
function content(entry:EntryV2){return {entryId:entry.entryId,date:entry.date,title:entry.title,body:entry.body,time:entry.time,deleted:entry.deleted,createdAt:entry.createdAt,updatedAt:entry.updatedAt}}
const running=new WeakSet<EntryStore>()
export async function syncEntries(store:EntryStore,api:Api){
 if(running.has(store))return
 running.add(store)
 try{
  const cap=await api('v2/capabilities') as {entriesV2:boolean;epoch:string}
  if(cap.entriesV2!==true||typeof cap.epoch!=='string'||!cap.epoch)throw Error('This service does not support entry synchronization.')
  await store.bind(cap.epoch)
  for(const op of await store.queue()){
   if(op.legacy)throw Error('Legacy pending notes require server migration review before synchronization.')
   const ready=await store.prepare(op,cap.epoch)
   const response=await api('v2/entries',{epoch:cap.epoch,operation:{id:ready.id,baseRevision:ready.baseRevision,entry:content(ready.entry)}}) as {epoch:string;record:unknown}
   const acknowledged=record(response.record)
   if(response.epoch!==cap.epoch||acknowledged.id!==ready.id||JSON.stringify(content(acknowledged.entry))!==JSON.stringify(content(ready.entry)))throw Error('Entry acknowledgement mismatch; pending changes retained.')
   await store.accept([acknowledged],cap.epoch,undefined,ready)
  }
  let cursor=(await store.state()).cursor
  for(let i=0;i<20;i++){
   const page=await api(`v2/changes?cursor=${cursor}`) as {epoch:string;cursor:number;hasMore:boolean;changes:unknown[]}
   if(page.epoch!==cap.epoch||!Array.isArray(page.changes)||page.changes.length>100||typeof page.hasMore!=='boolean'||!Number.isSafeInteger(page.cursor)||page.cursor<cursor)throw Error('Invalid entry change page.')
   let previous=cursor;const rows=page.changes.map(value=>{const row=record(value);if(row.revision<=previous)throw Error('Invalid entry change order.');previous=row.revision;return row})
   if(page.cursor!==previous||page.hasMore&&!rows.length)throw Error('Invalid entry cursor.')
   await store.accept(rows,cap.epoch,page.cursor);cursor=page.cursor;if(!page.hasMore)return
  }
 }finally{running.delete(store);if(typeof window!=='undefined')window.dispatchEvent(new Event('calendar-entries-changed'))}
}
