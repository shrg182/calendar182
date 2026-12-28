import {splitNoteTitle} from './noteTitle'
export function NoteReadingPreview({text,dirty,compact=false}:{text:string;dirty:boolean;compact?:boolean}){
 const {title,body}=splitNoteTitle(text)
 const parts=body.split(/(https?:\/\/[^\s<>"']+)/g)
 return <section className="note-reading-preview" aria-label="Note reading preview">
  {!compact&&<><h3>Note preview</h3><p className="preview-state">{dirty?'Unsaved changes · preview updates as you type.':'Saved note'}</p></>}
  <div className="note-full-text">{title&&<h4 className="note-preview-title">{title}</h4>}{body?parts.map((part,index)=>/^https?:\/\//.test(part)?<a key={index} href={part} target="_blank" rel="noopener noreferrer">{part}</a>:part):title?null:compact?'No saved note for this date.':'Your note will appear here as you type.'}</div>
 </section>
}
