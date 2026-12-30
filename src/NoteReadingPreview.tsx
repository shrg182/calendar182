import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {splitNoteTitle} from './noteTitle'
export function NoteReadingPreview({text,dirty,compact=false,bodyOnly=false}:{text:string;dirty:boolean;compact?:boolean;bodyOnly?:boolean}){
 const {title,body}=bodyOnly?{title:'',body:text}:splitNoteTitle(text)
 return <section className="note-reading-preview" aria-label="Note reading preview">
  {!compact&&<><h3>Note preview</h3><p className="preview-state">{dirty?'Unsaved changes · preview updates as you type.':'Saved note'}</p></>}
  <div className="note-full-text">{title&&<h4 className="note-preview-title">{title}</h4>}{body?<div className="note-markdown"><Markdown remarkPlugins={[remarkGfm]} components={{a:({href,children})=>href?<a href={href} target="_blank" rel="noopener noreferrer">{children}</a>:<span>{children}</span>,img:({alt})=><span>{alt}</span>}}>{body}</Markdown></div>:title?null:compact?'No saved note for this date.':'Your note will appear here as you type.'}</div>
 </section>
}
