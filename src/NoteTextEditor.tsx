import {useId,useLayoutEffect,useRef,useState} from 'react'
import {formatNote,insertNoteLink} from './noteFormatting'
import type {NoteEdit,NoteFormat} from './noteFormatting'
import {NoteReadingPreview} from './NoteReadingPreview'
type Caret={start:number;end:number;direction:'forward'|'backward'|'none';scrollTop:number}
export function NoteTextEditor({value,onChange,disabled=false,maxLength=20000,label,id}:{value:string;onChange:(value:string)=>void;disabled?:boolean;maxLength?:number;label:string;id?:string}){
 const generated=useId(),editorId=id||generated,textarea=useRef<HTMLTextAreaElement>(null)
 const pending=useRef<Caret|null>(null),previewCaret=useRef<Caret|null>(null),linkCaret=useRef<Caret|null>(null),linkSource=useRef(''),composingRef=useRef(false)
 const [preview,setPreview]=useState(false),[linkOpen,setLinkOpen]=useState(false),[address,setAddress]=useState(''),[error,setError]=useState(''),[composing,setComposing]=useState(false)
 function caret():Caret|null{const el=textarea.current;return el?{start:el.selectionStart,end:el.selectionEnd,direction:el.selectionDirection,scrollTop:el.scrollTop}:null}
 function restore(position:Caret){const el=textarea.current;if(!el)return;el.focus({preventScroll:true});el.setSelectionRange(position.start,position.end,position.direction);el.scrollTop=position.scrollTop}
 useLayoutEffect(()=>{if(!preview&&pending.current){restore(pending.current);pending.current=null}},[value,preview,linkOpen])
 function apply(edit:NoteEdit){
  if(edit.value.length>maxLength){setError(`Keep this note within ${maxLength.toLocaleString()} characters.`);return false}
  setError('');const position:Caret={start:edit.start,end:edit.end,direction:'forward',scrollTop:textarea.current?.scrollTop||0}
  if(edit.value===value)restore(position);else{pending.current=position;onChange(edit.value)}
  return true
 }
 function format(kind:NoteFormat){if(composingRef.current)return;const position=caret();if(position)apply(formatNote(value,position.start,position.end,kind))}
 function openLink(){if(composingRef.current)return;linkCaret.current=caret();if(!linkCaret.current)return;linkSource.current=value;setLinkOpen(true);setAddress('');setError('')}
 function insert(){
  if(composingRef.current)return
  if(value!==linkSource.current){setError('The note changed. Cancel this link, select the text and open Link again.');return}
  const position=linkCaret.current;if(!position)return
  try{if(apply(insertNoteLink(value,position.start,position.end,address)))setLinkOpen(false)}catch(e){setError(e instanceof Error?e.message:'Enter a valid link address.')}
 }
 function togglePreview(){
  if(composingRef.current)return
  if(preview)pending.current=previewCaret.current;else previewCaret.current=caret()
  setPreview(!preview);setLinkOpen(false);setError('')
 }
 return <div className="note-text-editor"><div className="note-format-toolbar" role="group" aria-label="Note formatting">
 {([['heading','Heading'],['bold','Bold'],['italic','Italic'],['bullets','Bullets'],['numbered','Numbered']] as const).map(([kind,text])=><button key={kind} type="button" disabled={disabled||preview||composing||linkOpen} aria-controls={editorId} onPointerDown={e=>e.preventDefault()} onClick={()=>format(kind)}>{text}</button>)}
 <button type="button" disabled={disabled||preview||composing||linkOpen} onPointerDown={e=>e.preventDefault()} onClick={openLink}>Link</button>
 <button type="button" disabled={disabled||composing} aria-pressed={preview} onClick={togglePreview}>Preview</button></div>
 {linkOpen&&<div className="note-link-editor" role="group" aria-label="Insert note link"><label>Link address<input type="url" autoFocus value={address} placeholder="https://example.com" onChange={e=>setAddress(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();insert()}}}/></label><button type="button" onClick={insert}>Insert link</button><button type="button" onClick={()=>{pending.current=value===linkSource.current?linkCaret.current:caret();setLinkOpen(false);setError('')}}>Cancel link</button></div>}
 <textarea ref={textarea} id={editorId} aria-label={label} aria-describedby={`${generated}-hint`} hidden={preview} rows={6} maxLength={maxLength} disabled={disabled} value={value}
 onCompositionStart={()=>{composingRef.current=true;setComposing(true)}} onCompositionEnd={()=>{composingRef.current=false;setComposing(false)}}
 onChange={e=>{setError('');onChange(e.target.value)}} onKeyDown={e=>{if(e.nativeEvent.isComposing||composingRef.current)return;if(!e.altKey&&(e.ctrlKey||e.metaKey)&&['b','i'].includes(e.key.toLowerCase())){e.preventDefault();format(e.key.toLowerCase()==='b'?'bold':'italic')}}}/>
 {preview&&<div className="note-editor-preview"><NoteReadingPreview text={value} dirty compact bodyOnly/></div>}{error&&<p role="alert">{error}</p>}
 <small id={`${generated}-hint`} className="note-format-hint">Select text to format it. Preview shows formatting; click Save to keep changes.</small></div>
}
