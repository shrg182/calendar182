import {storageOptions} from './storage'
import {useContext} from 'react'
import {ComputerStorageContext} from './computerStorageContext'
import {BackupStatus} from './BackupStatus'

export function StorageSettings(){
  const control=useContext(ComputerStorageContext)
  const computer=control!==null
  const enabled=control?.enabled===true
  if(control?.provider==='sqlitecloud')return <section className="storage-settings" aria-labelledby="storage-heading"><h3 id="storage-heading">Storage options</h3><p>Active storage: <strong>{enabled?'This device + SQLite Cloud':'This device · cloud sync paused'}</strong>.</p><fieldset><legend>Where to keep your cloud workspace</legend>{[false,true].map(next=><label className="storage-option" key={String(next)}><input type="radio" name="storage-provider" checked={enabled===next} disabled={control.busy} onChange={()=>void control.select(next)}/><span>{next?'This device + SQLite Cloud':'This device · pause cloud sync'}</span></label>)}</fieldset><p>This selection applies to this account’s cloud workspace in this browser. A request already sent may finish. Resuming uploads saved pending edits. Other device and Mac workspaces remain separate.</p><p>Use portable downloads below for independent recovery copies. This preview does not run unattended cloud export jobs.</p></section>
  return <section className="storage-settings" aria-labelledby="storage-heading">
    <h3 id="storage-heading">Storage options</h3>
    <p>Active storage: <strong>{enabled?'This device + your computer (test)':'This device'}</strong>. No cloud account is connected.</p>
    <fieldset aria-describedby="storage-availability">
      <legend>Where to keep your notes</legend>
      {storageOptions.filter(option=>option.id==='local'||option.id==='computer'||option.available).map(option=><label className="storage-option" key={option.id}>
        <input type="radio" name="storage-provider" value={option.id} checked={enabled?option.id==='computer':option.id==='local'} disabled={control?.busy||!(option.available||(computer&&option.id==='computer'))} onChange={()=>{if(control)void control.select(option.id==='computer')}}/>
        <span><strong>{option.name}</strong><span>{option.purpose}</span><small>{computer&&option.id==='computer'?(enabled?'Connected in this isolated test build':'Paused — select to resume computer sync'):computer&&option.id==='local'?(enabled?'Local copies retained':'Active'):option.status}</small></span>
      </label>)}
    </fieldset>
    <details className="cloud-storage-options">
      <summary>Cloud services · planned ({storageOptions.filter(option=>option.id!=='local'&&option.id!=='computer'&&!option.available).length})</summary>
      <p>Connections and safe switching are not available yet.</p>
      <ul>{storageOptions.filter(option=>option.id!=='local'&&option.id!=='computer'&&!option.available).map(option=><li key={option.id}>{option.name}</li>)}</ul>
    </details>
    <p id="storage-availability">Cloud options will become selectable when their connections and safe data transfer are ready. {computer?'This selection applies to all Calendar tabs for this account in this browser. This device pauses new sync requests; a request already sent may finish. Your computer resumes pending saved edits. Both choices retain local notes, history, drafts and existing computer copies. Your usual Calendar notes remain separate.':'The computer sync experiment is separate from this Calendar.'}</p>
    <p>You can export and import backups below to move saved notes between browsers now.</p>
    {control&&<BackupStatus account={control.account}/>}
  </section>
}
