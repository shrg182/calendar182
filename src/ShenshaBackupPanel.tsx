import {BackupFilePicker} from './BackupFilePicker'
import {useRef,useState} from 'react'
import type {useShensha} from './useShensha'
import {items,originLabels,birthScopes,validateSettings} from './shensha'
import {createShenshaBackup,parseShenshaBackup} from './shenshaBackup'
type Preview=ReturnType<typeof parseShenshaBackup>&{expected:string;current:ReturnType<typeof createShenshaBackup>['settings']}
export function ShenshaBackupPanel({model,exportOnly=false}:{model:ReturnType<typeof useShensha>;exportOnly?:boolean}){
 const [preview,setPreview]=useState<Preview|null>(null),[error,setError]=useState(''),[reading,setReading]=useState(false),[message,setMessage]=useState('')
 const [filename,setFilename]=useState(''),[importing,setImporting]=useState(false)
 const sequence=useRef(0)
 function exportSettings(){setError('');setMessage('');try{
  const backup=createShenshaBackup(model.checkedSaved()),url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}))
  const link=document.createElement('a');link.href=url;link.download=`calendar182-shensha-${new Date().toISOString().replace(/[:.]/g,'-')}.json`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);setMessage('Chart indicators backup download started.')
 }catch(e){setError(e instanceof Error?e.message:'Could not export settings.')}}
 async function choose(file:File|undefined){if(!file)return;const request=++sequence.current;setPreview(null);setError('');setMessage('');setFilename(file.name);setReading(true)
  try{const current=model.dirty?validateSettings(model.saved):model.checkedSaved();if(file.size>25*1024*1024)throw Error('Choose a backup smaller than 25 MB.');const parsed=parseShenshaBackup(await file.text());if(request===sequence.current)setPreview({...parsed,current,expected:JSON.stringify(current)})}
  catch(e){if(request===sequence.current)setError(e instanceof Error?e.message:'Could not read settings backup.')}
  finally{if(request===sequence.current)setReading(false)}
 }
 const pickerLocked=model.busy||!model.ready||reading||importing
 const locked=model.dirty||pickerLocked
 const changed=preview?items.filter(([id])=>JSON.stringify(preview.current.selections[id])!==JSON.stringify(preview.settings.selections[id])):[]
 const describe=(rule:Preview['settings']['selections'][typeof items[number][0]])=>`${rule.name?'Name: '+rule.name+' · ':''}${rule.enabled?'On':'Off'} · ${rule.targets.join('、')||'No targets'} · ${originLabels[rule.origin||'unclassified']}${rule.effect?' · '+rule.effect:''}`
 const stale=preview&&JSON.stringify(model.saved)!==preview.expected
 if(exportOnly)return <section className="shensha-backup" aria-label="Export Chart settings"><h3>Export saved Chart settings</h3><p>Download the settings for this workspace, including custom names and pillar inputs. Notes are not included.</p><button disabled={model.dirty||model.busy||!model.ready} onClick={exportSettings}>Export Chart settings</button>{model.dirty&&<p>Save or load your selections before exporting.</p>}{error&&<p role="alert">{error}</p>}{message&&<p role="status">{message}</p>}</section>
 return <section className="shensha-backup" aria-label="Chart settings backup"><h3>Chart settings backup</h3><p>Export saved targets, strengths, custom effects, time zone and retained birth-pillar data. Notes and account credentials are not included. The file can be imported on another device.</p>
 <button disabled={model.dirty||model.busy||!model.ready||reading} onClick={exportSettings}>Export Chart settings</button>
 <div className="backup-import-panel"><h4>Import Chart settings</h4><p className="import-step">1. Choose backup</p><BackupFilePicker label="Import Chart settings" filename={filename} disabled={pickerLocked} onChoose={file=>void choose(file)}/>

 {model.dirty&&<p>You can choose and review a backup now. Before replacing settings, open Chart settings and save your changes or load saved selections. Export also requires saved selections.</p>}{reading&&<p role="status">Reading settings backup…</p>}
 {preview&&<div className="import-preview"><h4>2. Review Chart indicators import</h4><p>Preview only—nothing has been imported yet.</p><p>Backup: {preview.source}{preview.exportedAt?` · ${new Date(preview.exportedAt).toLocaleString()}`:' · Export date not provided'}. {changed.length} items change; {items.filter(([id])=>preview.settings.selections[id].enabled).length} enabled after import.</p>
 {preview.source==='Health Calendar'&&<p>Health Calendar backup converted for review. Targets and retained pillars are preserved. This file does not specify a time zone; the device time zone will be used. Missing 命/运 selections remain unclassified.</p>}
 <p>Time zone: {preview.current.zone||'Device time zone'} → {preview.settings.zone||'Device time zone'}. A device time zone follows the receiving device.</p>
 <p>Retained birth pillars: {birthScopes.filter(scope=>preview.current.birth[scope]).length} → {birthScopes.filter(scope=>preview.settings.birth[scope]).length} entered. {JSON.stringify(preview.current.birth)===JSON.stringify(preview.settings.birth)?'Unchanged.':'Will be replaced; these are hidden from normal use.'}</p>
 {changed.length>0&&<ul className="shensha-import-changes">{changed.map(([id,name])=><li key={id}><strong>{name}</strong><div>Current: {describe(preview.current.selections[id])}</div><div>Import: {describe(preview.settings.selections[id])}</div></li>)}</ul>}
 <p>This replaces all Chart settings in the current browser/account. Export the current settings first if you want to keep a copy.</p>
 {stale&&<p role="alert">Selections changed since this preview. Choose the file again.</p>}
 <h4>3. Confirm import</h4><div className="note-actions"><button disabled={locked||Boolean(stale)} onClick={async()=>{if(locked)return;setImporting(true);setError('');try{await model.importSettings(preview.settings,preview.expected);setPreview(null);setMessage('Chart settings imported on this device.')}catch(e){setError(e instanceof Error?e.message:'Import failed.')}finally{setImporting(false)}}}>Replace Chart settings</button><button disabled={pickerLocked} onClick={()=>{sequence.current++;setFilename('');setPreview(null);setReading(false);setError('')}}>Cancel Chart indicators import</button></div></div>}
 {error&&<p role="alert">{error}</p>}{message&&<p role="status" className="import-result">{message}</p>}</div></section>
}
