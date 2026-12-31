import {NoteSaveStatus} from './NoteSaveStatus'
import {useEffect,useId,useState} from 'react'
import type {ReactNode} from 'react'
type Category='notes'|'influences'
export function SelectedDayCategories({lunar,notes,influences,onOpenDay,onSave,date,status}:{lunar:ReactNode;notes:ReactNode;influences:ReactNode;onOpenDay:()=>void;onSave:()=>void;date:string;status:string}){
 const [active,setActive]=useState<Category|null>(null),[lunarOpen,setLunarOpen]=useState(false),id=useId()
 const [trialStatus,setTrialStatus]=useState('')
 useEffect(()=>{const listener=(event:Event)=>{const detail=(event as CustomEvent).detail;if(detail.date===date)setTrialStatus(detail.message)};window.addEventListener('entry-trial-status',listener);return()=>window.removeEventListener('entry-trial-status',listener)},[date])
 const categories=[['notes','Daily notes'],['influences','Chart indicators']] as const
 function choice(category:Category,label:string){return <button type="button" aria-expanded={active===category} aria-controls={`${id}-${category}`} onClick={()=>setActive(active===category?null:category)}>{label}</button>}
 return <><section className="lunar-top-content" id={`${id}-lunar`} aria-label="Lunar and details" hidden={!lunarOpen}>{lunar}</section><div className="day-category-menu" role="group" aria-label="Selected day categories"><button type="button" aria-expanded={lunarOpen} aria-controls={`${id}-lunar`} onClick={()=>setLunarOpen(!lunarOpen)}>Lunar and details</button>{choice('notes','Daily notes')}<div className="category-placeholder">Health records</div><div className="category-placeholder">Tasks &amp; reminders</div>{choice('influences','Chart indicators')}<button type="button" onClick={onOpenDay}>Open day view</button></div>{new URLSearchParams(location.search).get('entryTrial')!=='1'&&<div className="selected-date-save"><button onClick={()=>{setTrialStatus('Saving…');onSave()}}>Save all</button><NoteSaveStatus status={new URLSearchParams(location.search).get('entryTrial')==='1'?trialStatus:status} dirty={(new URLSearchParams(location.search).get('entryTrial')==='1'?trialStatus:status)==='Unsaved changes'}/></div>}<div className="shared-category-content">{categories.map(([category,label])=><section key={category} id={`${id}-${category}`} aria-label={label} hidden={active!==category}><h3>{label}</h3>{category==='notes'?notes:influences}</section>)}</div></>
}
