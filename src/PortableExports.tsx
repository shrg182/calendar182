import {useContext,useEffect,useState} from 'react'
import {ComputerStorageContext} from './computerStorageContext'
import {computerApi,parseSession} from './computerSync'
import {nextExportBoundary} from './portableSchedule'
import type {ExportFrequency} from './portableSchedule'
import {storageScope} from './notes'
import {noteStore} from './storage'
import {createShenshaBackup} from './shenshaBackup'
import type {ShenshaSettings} from './shensha'
interface ExportState {enabled:boolean;frequency:ExportFrequency;zone:string;dueAt:string|null;lastSuccessAt:string|null;error:boolean;destinationConfigured?:boolean;lastFile?:string|null;workerFailed?:boolean}
const initial=():ExportState=>({enabled:false,frequency:'monthly',zone:Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Detroit',dueAt:null,lastSuccessAt:null,error:false})
function checked(value:unknown):ExportState{
 const data=value as ExportState
 if(!data||typeof data.enabled!=='boolean'||!['monthly','quarterly','yearly'].includes(data.frequency)||typeof data.zone!=='string'||!['dueAt','lastSuccessAt'].every(key=>data[key as 'dueAt'|'lastSuccessAt']===null||Number.isFinite(Date.parse(data[key as 'dueAt'|'lastSuccessAt']!))))throw Error('Export status could not be read.')
 new Intl.DateTimeFormat('en-US',{timeZone:data.zone})
 return data
}
export function PortableExports({checkedSettings,blocked}:{checkedSettings:()=>ShenshaSettings;blocked:boolean}){
 const computer=useContext(ComputerStorageContext),account=computer?.provider==='sqlitecloud'?undefined:computer?.account
 const localKey=`calendar182.portable-exports.v1:${storageScope()}`
 const [clock,setClock]=useState(()=>Date.now())
 useEffect(()=>{const timer=setInterval(()=>setClock(Date.now()),60000);return()=>clearInterval(timer)},[])
 const [state,setState]=useState<ExportState|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('')
 const [frequency,setFrequency]=useState<ExportFrequency>('monthly'),[zone,setZone]=useState(initial().zone),[enabled,setEnabled]=useState(false)
 function update(next:ExportState){setState(next);setFrequency(next.frequency);setZone(next.zone);setEnabled(next.enabled)}
 useEffect(()=>{
  let active=true
  async function load(first=false){try{
   const next=account?checked(await computerApi('portable-exports',undefined,account)):checked(JSON.parse(localStorage.getItem(localKey)||JSON.stringify(initial())))
   if(active){if(first)update(next);else setState(next);setError('')}
  }catch{if(active)setError('Portable export status is unavailable. Check the connection and retry.')}}
  void load(true)
  const timer=account?setInterval(()=>{if(!document.hidden)void load()},60000):undefined
  return()=>{active=false;if(timer)clearInterval(timer)}
 },[account,localKey])
 async function remote(action:string,config?:object){
  const session=parseSession(await computerApi('session',undefined,account))
  return checked(await computerApi('portable-exports',{action,epoch:session.epoch,...config},account))
 }
 async function configure(){
  setBusy(true);setError('');setMessage('')
  try{
   nextExportBoundary(new Date(),frequency,zone)
   const next=account?await remote('configure',{enabled,frequency,zone}):{...state!,enabled,frequency,zone,dueAt:enabled?(state!.enabled&&state!.frequency===frequency&&state!.zone===zone?state!.dueAt:nextExportBoundary(new Date(),frequency,zone)):null}
   if(!account)localStorage.setItem(localKey,JSON.stringify(next))
   update(next);setMessage('Export schedule saved.')
  }catch{setError('Could not save the export schedule. Check the time zone, destination and connection; retry.')}
  finally{setBusy(false)}
 }
 async function exportNow(){
  setBusy(true);setError('');setMessage('')
  try{
   if(account){const next=await remote('export');update(next);if(!next.error)setMessage('Portable archive verified in the selected folder.')}
   else{
    const settings=createShenshaBackup(checkedSettings()),notes=await noteStore.exportBackup(),now=new Date()
    const archive={format:'calendar182-portable',version:1,exportedAt:now.toISOString(),account:computer?.provider==='sqlitecloud'?computer.account:null,scope:'this-browser',notesBackup:notes,settingsBackup:settings,settingsHistory:[]}
    const serialized=JSON.stringify(archive,null,2)
    if(new TextEncoder().encode(serialized).length>25*1024*1024)throw Error('Archive exceeds the 25 MB import limit.')
    const url=URL.createObjectURL(new Blob([serialized],{type:'application/json'})),link=document.createElement('a')
    link.href=url;link.download=`calendar182-portable-${now.toISOString().replaceAll(':','-')}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
    const next={...state!,lastSuccessAt:now.toISOString(),dueAt:state!.enabled?nextExportBoundary(now,state!.frequency,state!.zone):null}
    localStorage.setItem(localKey,JSON.stringify(next));update(next);setMessage('Download requested. Check your downloaded file; browser downloads cannot be verified automatically.')
   }
  }catch(e){setError(e instanceof Error?e.message:'Could not export. Previous archives are retained; retry.')}
  finally{setBusy(false)}
 }
 const due=state?.enabled&&state.dueAt&&clock>=Date.parse(state.dueAt)
 return <section className="portable-exports" aria-labelledby="portable-title" aria-busy={busy}>
  <h3 id="portable-title">Scheduled portable exports</h3>
  <p>Complete saved notes, retained history and saved Chart indicator settings in one JSON archive. Readable personal data; credentials and unsaved drafts are excluded.</p>
  {state&&<>
   <label><input type="checkbox" checked={enabled} disabled={busy} onChange={event=>setEnabled(event.target.checked)}/>{account?' Enable automatic exports':' Enable export reminders'}</label>
   <label htmlFor="portable-frequency">Frequency</label><select id="portable-frequency" value={frequency} disabled={busy} onChange={event=>setFrequency(event.target.value as ExportFrequency)}><option value="monthly">Monthly (recommended)</option><option value="quarterly">Quarterly</option><option value="yearly">Yearly</option></select>
   <label htmlFor="portable-zone">Schedule time zone</label><input id="portable-zone" value={zone} disabled={busy} onChange={event=>setZone(event.target.value)} placeholder="America/Detroit"/>
   <p>Next due: {state.enabled&&state.dueAt?`${new Date(state.dueAt).toLocaleString('en-US',{timeZone:state.zone})} (${state.zone})`:'Off'}. {account?'Last verified archive':'Last download requested'}: {state.lastSuccessAt?new Date(state.lastSuccessAt).toLocaleString():'None yet'}.</p>
   {account?<><p>Destination: {state.destinationConfigured?'Selected computer backup folder → Calendar182PortableExports':'No destination configured'}. Retention: keep all archives.</p><p>The Mac must be running. After downtime, one current archive catches up; missed period-end states cannot be reconstructed. Device-only and pending edits are excluded. Local verification does not confirm cloud upload.</p></>:<p>Check reminders in Profile → Backups & data. Download manually when due; downloads cannot run while this browser is closed. Keep each archive in your chosen private folder.</p>}
   {state.lastFile&&<p>Last file: {state.lastFile}</p>}
   {due&&!account&&<p role="status">Your portable export is due. Choose Export now and keep the downloaded file.</p>}
   {(state.error||state.workerFailed)&&<p role="alert">Portable export failed. Previous archives are retained. Check the destination and retry Export now; the scheduler also retries overdue exports.</p>}
   <div className="note-actions"><button disabled={busy} onClick={()=>void configure()}>Save export schedule</button><button disabled={busy||(!account&&blocked)||Boolean(account&&!state.destinationConfigured)} onClick={()=>void exportNow()}>Export now</button></div>
  </>}
  <p>Restore notes using Import notes backup, then select the same archive under Import Chart indicator settings to review and replace settings separately. Earlier settings versions remain in the archive for recovery.</p>
  {message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}
 </section>
}

export function PortableExportReminder({onSettings}:{onSettings:()=>void}){
 const computer=useContext(ComputerStorageContext)
 const [due,setDue]=useState(false)
 useEffect(()=>{
  if(computer&&computer.provider!=='sqlitecloud')return
  const check=()=>{try{const value=checked(JSON.parse(localStorage.getItem(`calendar182.portable-exports.v1:${storageScope()}`)||'null'));setDue(Boolean(value.enabled&&value.dueAt&&Date.now()>=Date.parse(value.dueAt)))}catch{setDue(false)}}
  check();const timer=setInterval(check,60000);window.addEventListener('storage',check);window.addEventListener('focus',check)
  return()=>{clearInterval(timer);window.removeEventListener('storage',check);window.removeEventListener('focus',check)}
 },[computer])
 return due?<p role="status">Your portable export is due. <button onClick={onSettings}>Open export settings</button></p>:null
}
