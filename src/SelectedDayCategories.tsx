import {useId,useState} from 'react'
import type {ReactNode} from 'react'
type Category='lunar'|'notes'|'influences'
export function SelectedDayCategories({lunar,notes,influences,onOpenDay}:{lunar:ReactNode;notes:ReactNode;influences:ReactNode;onOpenDay:()=>void}){
 const [active,setActive]=useState<Category|null>(null),id=useId()
 const categories=[['lunar','Lunar and details'],['notes','Daily notes'],['influences','Chart indicators']] as const
 function choice(category:Category,label:string){return <button type="button" aria-expanded={active===category} aria-controls={`${id}-${category}`} onClick={()=>setActive(active===category?null:category)}>{label}</button>}
 return <><div className="day-category-menu" role="group" aria-label="Selected day categories">{choice('lunar','Lunar and details')}{choice('notes','Daily notes')}<div className="category-placeholder">Health records</div><div className="category-placeholder">Tasks &amp; reminders</div>{choice('influences','Chart indicators')}<button type="button" onClick={onOpenDay}>Open day view</button></div><div className="shared-category-content">{categories.map(([category,label])=><section key={category} id={`${id}-${category}`} aria-label={label} hidden={active!==category}><h3>{label}</h3>{category==='lunar'?lunar:category==='notes'?notes:influences}</section>)}</div></>
}
