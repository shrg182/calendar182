import {ComputerStorageContext} from './computerStorageContext'
import {computerApi} from './computerSync'
import {syncEntries} from './entrySync'
import {useContext,useEffect,useMemo,useState} from 'react'
import {EntryStore} from './entryStore'
import type {EntryV2} from './entryMigration'
import {storageScope} from './notes'
export function useEntryPreview(enabled:boolean){
 const control=useContext(ComputerStorageContext)
 const store=useMemo(()=>enabled?new EntryStore(storageScope()):null,[enabled]),[entries,setEntries]=useState<EntryV2[]>([])
 useEffect(()=>{if(!store)return;let active=true;const refresh=()=>{void store.list().then(rows=>{if(active)setEntries(rows.sort((a,b)=>a.createdAt.localeCompare(b.createdAt)||a.entryId.localeCompare(b.entryId)))})};refresh();window.addEventListener('calendar-entries-changed',refresh);window.addEventListener('focus',refresh);return()=>{active=false;window.removeEventListener('calendar-entries-changed',refresh);window.removeEventListener('focus',refresh)}},[store])
 useEffect(()=>{if(!store||!control?.enabled||!control.canSync)return;const sync=()=>{void syncEntries(store,(path,body)=>computerApi(path,body,control.account)).catch(()=>{/* Pending entries remain local; entry tools expose retry errors. */})};sync();window.addEventListener('focus',sync);return()=>window.removeEventListener('focus',sync)},[store,control?.enabled,control?.canSync,control?.account,control?.syncing])
 return entries
}
