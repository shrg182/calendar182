import type {EntryV2,EntryMigrationPlan} from './entryMigration'
export interface EntryOperation {id:string;entry:EntryV2;sequence?:number;baseRevision?:number;epoch?:string;legacy?:boolean}
/** Independent v2 trial database. Legacy stores are never opened or changed here. */
export class EntryStore {
 private db:Promise<IDBDatabase>
 readonly scope:string
 constructor(scope:string){
  this.scope=scope
  if(!scope)throw Error('Entry storage requires a scope.')
  this.db=new Promise((resolve,reject)=>{const request=indexedDB.open(`calendar182.entries-trial.v2:${scope}`,1);request.onupgradeneeded=()=>{const db=request.result;db.createObjectStore('entries',{keyPath:'entryId'}).createIndex('date','date');db.createObjectStore('history',{keyPath:'id'});db.createObjectStore('outbox',{keyPath:'sequence',autoIncrement:true}).createIndex('id','id',{unique:true});db.createObjectStore('meta',{keyPath:'key'})};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)})
 }
 private async transaction<T>(stores:string[],work:(tx:IDBTransaction,set:(value:T)=>void)=>void){const db=await this.db;return new Promise<T>((resolve,reject)=>{const tx=db.transaction(stores,'readwrite');let result:T;tx.oncomplete=()=>resolve(result);tx.onabort=()=>reject(tx.error||Error('Entry transaction cancelled.'));try{work(tx,value=>result=value)}catch(error){tx.abort();reject(error)}})}
 async list(){return this.transaction<EntryV2[]>(['entries'],(tx,set)=>{const r=tx.objectStore('entries').getAll();r.onsuccess=()=>set(r.result)})}
 async queue(){return this.transaction<EntryOperation[]>(['outbox'],(tx,set)=>{const r=tx.objectStore('outbox').getAll();r.onsuccess=()=>set(r.result)})}
 async history(){return this.transaction<EntryOperation[]>(['history'],(tx,set)=>{const r=tx.objectStore('history').getAll();r.onsuccess=()=>set(r.result)})}
 async migrate(plan:EntryMigrationPlan){
  if(plan.scope!==this.scope)throw Error('Migration scope mismatch.')
  return this.transaction<boolean>(['entries','history','outbox','meta'],(tx,set)=>{const r=tx.objectStore('meta').get('migration');r.onsuccess=()=>{if(r.result){set(false);return}const entries=tx.objectStore('entries').count();entries.onsuccess=()=>{if(entries.result){tx.abort();return}for(const entry of plan.entries)tx.objectStore('entries').put(entry);for(const row of plan.history)tx.objectStore('history').put({id:row.operationId,entry:row,legacy:true});for(const row of plan.pending)tx.objectStore('outbox').add({id:row.operationId,entry:row,legacy:true});tx.objectStore('meta').put({key:'migration',version:2});set(true)}}})
 }
 async save(entry:EntryV2){return (await this.saveMany([entry]))[0]}
 async saveMany(entries:EntryV2[]){
  for(const entry of entries)if(!entry.entryId||!/^\d{4}-\d{2}-\d{2}$/.test(entry.date)||entry.title.length>120||/[\r\n]/.test(entry.title)||entry.body.length+(entry.title?entry.title.length+4:0)>20000||(!entry.deleted&&!(entry.title+entry.body).trim())||(entry.deleted&&(entry.title||entry.body)))throw Error('Invalid entry.')
  const operations=entries.map(entry=>({id:crypto.randomUUID(),entry:structuredClone(entry)}))
  await this.transaction<void>(['entries','history','outbox'],tx=>{for(const operation of operations){tx.objectStore('entries').put(operation.entry);tx.objectStore('history').put(operation);tx.objectStore('outbox').add(operation)}})
  if(typeof window!=='undefined')window.dispatchEvent(new Event('calendar-entries-changed'))
  return operations
 }

 async restoreBackup(entries:EntryV2[],history:EntryOperation[]){
  // Imported operations receive fresh IDs; old history is retained without replaying it.
  const operations=entries.map(entry=>({id:crypto.randomUUID(),entry:structuredClone(entry)}))
  for(const e of entries)if(e.title.length>120||e.body.length+(e.title?e.title.length+4:0)>20000)throw Error('Merged entry is too long. Nothing was imported.')
  await this.transaction<void>(['entries','history','outbox'],tx=>{
   for(const row of history)tx.objectStore('history').put({id:'import:'+crypto.randomUUID(),entry:row.entry})
   for(const row of operations){tx.objectStore('entries').put(row.entry);tx.objectStore('history').put(row);tx.objectStore('outbox').add(row)}
  })
  if(typeof window!=='undefined')window.dispatchEvent(new Event('calendar-entries-changed'))
 }

 async state(){return this.transaction<{epoch?:string;cursor:number}>(['meta'],(tx,set)=>{const r=tx.objectStore('meta').get('sync');r.onsuccess=()=>set(r.result||{cursor:0})})}
 async bind(epoch:string){return this.transaction<void>(['meta'],tx=>{const r=tx.objectStore('meta').get('sync');r.onsuccess=()=>{if(r.result&&r.result.epoch!==epoch){tx.abort();return}tx.objectStore('meta').put({key:'sync',epoch,cursor:r.result?.cursor||0})}})}
 async prepare(operation:EntryOperation,epoch:string){return this.transaction<EntryOperation>(['outbox','meta'],(tx,set)=>{const q=tx.objectStore('outbox'),r=q.get(operation.sequence!);r.onsuccess=()=>{const row=r.result as EntryOperation|undefined;if(!row){set(operation);return}if(row.legacy){tx.abort();return}if(row.epoch&&row.epoch!==epoch){tx.abort();return}const revision=tx.objectStore('meta').get('revision:'+row.entry.entryId);revision.onsuccess=()=>{const ready={...row,epoch,baseRevision:row.baseRevision??revision.result?.revision??0};q.put(ready);set(ready)}}})}
 async accept(records:{id:string;revision:number;entry:EntryV2}[],epoch:string,cursor?:number,ack?:EntryOperation){
  return this.transaction<void>(['entries','history','outbox','meta'],tx=>{
   const q=tx.objectStore('outbox');if(ack?.sequence!==undefined)q.delete(ack.sequence)
   const sync=tx.objectStore('meta').get('sync'),pending=q.getAll()
   pending.onsuccess=()=>{if(sync.result?.epoch!==epoch){tx.abort();return}const protectedIds=new Set((pending.result as EntryOperation[]).map(row=>row.entry.entryId))
    for(const row of records){tx.objectStore('history').put(row);const r=tx.objectStore('meta').get('revision:'+row.entry.entryId);r.onsuccess=()=>{if((r.result?.revision||0)<=row.revision){tx.objectStore('meta').put({key:'revision:'+row.entry.entryId,revision:row.revision});if(!protectedIds.has(row.entry.entryId))tx.objectStore('entries').put(row.entry)}}}
    if(cursor!==undefined)tx.objectStore('meta').put({key:'sync',epoch,cursor:Math.max(cursor,sync.result.cursor)})
   }
  })
 }

}
