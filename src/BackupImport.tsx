import {BackupFilePicker} from './BackupFilePicker'
import {useState} from 'react'
import {parseBackup,mergeImportedNote} from './notes'
import type {ImportData,ImportMode,Note} from './notes'
export function BackupImport({notes,disabled,restore}:{notes:Record<string,Note>;disabled:boolean;restore:(data:ImportData,mode:ImportMode)=>Promise<number>}){
  const [preview,setPreview]=useState<ImportData|null>(null)
  const [mode,setMode]=useState<ImportMode>('keep'),[error,setError]=useState(''),[reading,setReading]=useState(false)
  const [filename,setFilename]=useState(''),[message,setMessage]=useState(''),[importing,setImporting]=useState(false)
  const locked=disabled||reading||importing
  async function choose(file:File|undefined){
    if(!file)return
    setPreview(null);setError('');setMessage('');setFilename(file.name);setMode('keep')
    setReading(true)
    try{
      if(file.size>25*1024*1024)throw new Error('Choose a backup smaller than 25 MB.')
      const parsed=parseBackup(JSON.parse(await file.text()));if(parsed.entriesBackup&&new URLSearchParams(location.search).get('entryTrial')!=='1')throw Error('Open the multiple-entry calendar (?entryTrial=1) to restore this backup.');setPreview(parsed)
    }catch(error){setError(error instanceof Error?error.message:'Could not read backup.')}
    finally{setReading(false)}
  }
  const mergePreview=preview&&mode==='merge'?preview.notes.map(imported=>{
    try{return {date:imported.date,previous:notes[imported.date],...mergeImportedNote(notes[imported.date],imported),error:''}}
    catch(error){return {date:imported.date,previous:notes[imported.date],action:'unchanged' as const,note:undefined,error:error instanceof Error?error.message:'Could not merge note.'}}
  }):null
  const mergeBlocked=mergePreview?.some(row=>row.error)||false
  async function confirmImport(){
    if(!preview||locked||mergeBlocked)return
    setImporting(true);setError('')
    try{const count=await restore(preview,mode);setMessage(`Import completed: ${count} original daily notes imported${preview.entriesBackup?'; multiple-entry notes restored':''}.`);setPreview(null)}
    catch(error){setError(error instanceof Error?error.message:'Import failed.')}
    finally{setImporting(false)}
  }
  return <section className="backup-import backup-import-panel" aria-label="Import notes"><h3>Import notes backup</h3><p className="import-step">1. Choose backup</p><BackupFilePicker label="Import notes backup" filename={filename} disabled={locked} onChoose={file=>void choose(file)}/>
  {reading&&<p role="status">Reading backup…</p>}

  {preview && <div className="import-preview"><h4>2. Review import</h4><p>Preview only—nothing has been imported yet.</p>{preview.entriesBackup&&<p>{preview.entriesBackup.entries.filter(e=>!e.deleted).length} multiple-entry notes included. Matching entry IDs follow the selected keep, replace or merge option.</p>}<p>{preview.notes.length} original daily notes ready; {preview.notes.filter(note=>notes[note.date]).length} dates already exist. {preview.notes.filter(note=>note.deleted).length} imported records are deletions.</p><label htmlFor="import-choice">Dates already on this device</label><select id="import-choice" value={mode} disabled={locked} onChange={event=>setMode(event.target.value as ImportMode)}><option value="keep">Keep existing notes</option><option value="replace">Replace with imported notes</option><option value="merge">Merge notes</option></select>{mergePreview&&<section aria-label="Merge preview"><p>{mergePreview.filter(row=>row.action==='added').length} dates to add; {mergePreview.filter(row=>row.action==='merged').length} to merge; {mergePreview.filter(row=>row.action==='unchanged').length} unchanged.</p><p>Existing text comes first, followed by imported text. Identical or already included text is skipped. Imported deletions do not delete notes.</p>{mergePreview.filter(row=>row.error).map(row=><p role="alert" key={row.date}>{row.error}</p>)}</section>}<details className="import-technical-details"><summary>Import details</summary><p>Replacing can restore notes or apply saved deletions. Previous versions will be retained. Imported current notes receive new operation IDs; the computer build queues them for synchronization when enabled. Earlier history is retained without replaying old operations.</p></details><h4>3. Confirm import</h4><div className="note-actions"><button disabled={locked||mergeBlocked} onClick={()=>void confirmImport()}>Import notes</button><button disabled={locked} onClick={()=>{setPreview(null);setFilename('');setError('');setMessage('')}}>Cancel import</button></div>{mergePreview&&<details className="import-date-review"><summary>Review individual dates (optional)</summary><div className="import-date-list">{mergePreview.filter(row=>row.action!=='unchanged').map(row=><details key={row.date}><summary>{row.date} · {row.action}</summary><pre className="merge-note-preview">{row.note?.text}</pre></details>)}<details><summary>Unchanged dates ({mergePreview.filter(row=>row.action==='unchanged').length})</summary>{mergePreview.filter(row=>row.action==='unchanged').map(row=><details key={row.date}><summary>{row.date} · unchanged</summary>{row.error?<p>{row.error}</p>:<pre className="merge-note-preview">{row.previous?.deleted?'No saved note':row.previous?.text||'No saved note'}</pre>}</details>)}</details></div></details>}</div>}
  {message&&<p role="status" className="import-result">{message}</p>}{error && <p role="alert">{error}</p>}</section>
}
