import {NoteTextEditor} from './NoteTextEditor'
import {useId,useState} from 'react'
import {splitNoteTitle,composeNoteTitle,NOTE_TITLE_LIMIT} from './noteTitle'
export function NoteTitleFields({value,disabled,onChange}:{value:string;disabled:boolean;onChange:(value:string)=>void}){
 const id=useId(),{title,body}=splitNoteTitle(value),[error,setError]=useState('')
 function update(nextTitle:string,nextBody:string){try{onChange(composeNoteTitle(nextTitle,nextBody));setError('')}catch(error){setError(error instanceof Error?error.message:'Could not update note.')}}
 return <><input className="note-title-input" id={id} aria-label="Note title" placeholder="Title (optional)" maxLength={NOTE_TITLE_LIMIT} disabled={disabled} value={title} onChange={event=>update(event.target.value,body)}/><NoteTextEditor label="Daily note" id="daily-note" maxLength={20000-(title?title.length+4:0)} disabled={disabled} value={body} onChange={value=>update(title,value)}/>{error&&<p role="alert">{error}</p>}</>
}
