import {useId,useRef} from 'react'
export function BackupFilePicker({label,filename,disabled,onChoose}:{label:string;filename:string;disabled:boolean;onChoose:(file:File)=>void}){
 const id=useId(),input=useRef<HTMLInputElement>(null)
 return <div className="backup-file-picker"><input ref={input} id={id} aria-label={label} type="file" accept=".json,application/json" hidden disabled={disabled} onChange={event=>{const file=event.target.files?.[0];event.target.value='';if(file)onChoose(file)}}/><button type="button" disabled={disabled} onClick={()=>input.current?.click()}>{filename?'Change file':'Choose backup file'}</button><span className="backup-filename">{filename||'No backup selected'}</span></div>
}
