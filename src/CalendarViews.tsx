import {CalendarEntryPreview,type CalendarEntrySummary} from './CalendarEntryPreview'
import {splitNoteTitle} from './noteTitle'
import {CalendarDateNavigation} from './CalendarDateNavigation'
import {storageScope} from './notes'
import {DatePillarLine} from './DatePillars'
import {ShenshaPreview} from './ShenshaPreview'
import {HorizontalCalendar} from './HorizontalCalendar'
import {useId,useState} from 'react'
import type {ReactNode} from 'react'
import type {ShenshaSettings} from './shensha'
import {dateKey,dateLabels,lunarLabel,monthDates} from './calendar'
import type {CalendarView} from './calendarNavigation'
const full=new Intl.DateTimeFormat('en-US',{dateStyle:'full'})
const monthTitle=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric'})
const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const min=new Date(1901,0,1,12),max=new Date(2100,11,31,12)
export function CalendarViews({view,date,selected,today,onView,onDate,onMove,onToday,onNavigate,onOpenProfile,onSearchNotes,settings,note,details,entrySummaries}:{entrySummaries:(date:Date)=>CalendarEntrySummary[];settings:ShenshaSettings;note:(date:Date)=>string;details:ReactNode;view:CalendarView;date:Date;selected:Date|null;today:Date;onView:(view:CalendarView,date?:Date)=>void;onDate:(date:Date)=>void;onMove:(delta:number)=>void;onToday:()=>void;onNavigate:(date:Date)=>void;onOpenProfile:(section:string)=>void;onSearchNotes:()=>void}){
 const framed=view==='month'||view==='week'
 const panelId=useId(),[controlsOpen,setControlsOpen]=useState(false),[closedDetails,setClosedDetails]=useState<string|null>(null)
 const selectedKey=selected?dateKey(selected):''
 const detailsOpen=closedDetails!==selectedKey
 const visibilityKey=`calendar182.cell-content.v2:${storageScope()}`
 const [visibility,setVisibility]=useState(()=>{try{const saved=JSON.parse(localStorage.getItem(visibilityKey)||'null'),legacy=localStorage.getItem('calendar182.month-display')!=='clean';return {month:{notes:saved?.month?.notes??legacy,indicators:saved?.month?.indicators??legacy},week:{notes:saved?.week?.notes??true,indicators:saved?.week?.indicators??true}}}catch{return {month:{notes:true,indicators:true},week:{notes:true,indicators:true}}}})
 const controls=visibility[view==='week'?'week':'month']
 const showNotes=controls.notes,showIndicators=controls.indicators
 const monthDisplay=showNotes||showIndicators?'contents':'clean'
 function toggleContent(kind:'notes'|'indicators'){if(view!=='month'&&view!=='week')return;const next={...visibility,[view]:{...visibility[view],[kind]:!visibility[view][kind]}};setVisibility(next);try{localStorage.setItem(visibilityKey,JSON.stringify(next))}catch{/* Controls remain usable without browser storage. */}}
 const start=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);start.setDate(start.getDate()-start.getDay())
 const week=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return d<min||d>max?null:d})
 const heading=view==='year'?String(date.getFullYear()):view==='month'?monthTitle.format(date):view==='day'?full.format(date):`${dateKey(week.find(d=>d) as Date)} – ${dateKey(week.filter(d=>d).at(-1) as Date)}`
 function cells(dates:(Date|null)[],compact=false){return <><div className="weekdays" aria-hidden="true">{weekdays.map(d=><span key={d}>{d}</span>)}</div><div className={`dates ${compact?'':`month-dates month-${monthDisplay}`}`}>
 {dates.map((d,i)=>{
  if(!d)return <span key={`blank-${i}`}/>
  const text=compact?'':note(d),labels=dateLabels(d),content=splitNoteTitle(text),outside=!compact&&d.getMonth()!==date.getMonth()
  return <button key={dateKey(d)} data-outside-month={outside||undefined} data-date={dateKey(d)} data-weekend={d.getDay()===0||d.getDay()===6?true:undefined} className={`date ${selected&&dateKey(d)===dateKey(selected)?'selected':''} ${text?'has-note':''}`} aria-label={`${full.format(d)}, ${lunarLabel(d)}${!compact&&text?', has note':''}`} aria-current={dateKey(d)===dateKey(today)?'date':undefined} onClick={()=>onDate(d)}>
   {compact?<span>{d.getDate()}</span>:<>
    <span className="month-date-header"><span className="month-date-number">{d.getDate()}</span><small lang="zh-CN" className={labels.special.length?'special':undefined}>{labels.compact}</small></span>
    {monthDisplay==='contents'?<span className="month-cell-body"><DatePillarLine date={d} zone={settings.zone}/>{showNotes&&(entrySummaries(d).length?<span className="calendar-entry-summaries">{entrySummaries(d).map((entry,index)=><CalendarEntryPreview key={index} entry={entry}/>)}</span>:<>{content.title&&<strong className="month-note-title">{content.title}</strong>}{content.body&&<span className="month-note">{content.body}</span>}</>)}{showIndicators&&<ShenshaPreview date={d} settings={settings} month expanded/>}</span>:null}
   </>}
  </button>
 })}</div></>}

 const atStart=view==='year'?date.getFullYear()===1901:view==='month'?date.getFullYear()===1901&&date.getMonth()===0:view==='week'?start<=min:dateKey(date)===dateKey(min)
 const atEnd=view==='year'?date.getFullYear()===2100:view==='month'?date.getFullYear()===2100&&date.getMonth()===11:view==='week'?new Date(start.getFullYear(),start.getMonth(),start.getDate()+6,12)>=max:dateKey(date)===dateKey(max)
 return <section className={framed?`month-workspace ${view}-workspace`:'panel calendar-panel'} aria-label={`${view[0].toUpperCase()+view.slice(1)} calendar`}>
 <div className="view-switch calendar-mode-nav" role="group" aria-label="Calendar view" data-mobile-open={controlsOpen}><button type="button" className="mobile-panel-toggle" aria-expanded={controlsOpen} aria-controls={`${panelId}-controls`} onClick={()=>setControlsOpen(!controlsOpen)}>Calendar controls · {view[0].toUpperCase()+view.slice(1)}<span aria-hidden="true">{controlsOpen?'−':'+'}</span></button><div className="calendar-controls-body" id={`${panelId}-controls`}>{(['year','month','week','day'] as const).map(v=><button key={v} aria-pressed={v===view} onClick={()=>{setControlsOpen(false);onView(v)}}>{v[0].toUpperCase()+v.slice(1)}</button>)}{framed&&<div className="month-view-controls sidebar-content-controls"><span className="sidebar-content-label">Content</span><div className="month-display" role="group" aria-label="Calendar content"><button type="button" aria-pressed={showNotes} onClick={()=>toggleContent('notes')}>Notes</button><button type="button" aria-pressed={showIndicators} onClick={()=>toggleContent('indicators')}>Chart indicators</button></div></div>}
 {framed&&<nav className="calendar-shortcuts" aria-label="Calendar shortcuts"><span>Tools</span><button type="button" onClick={()=>onOpenProfile('Chart settings')}>Chart settings</button><button type="button" onClick={onSearchNotes}>Search notes</button><button type="button" onClick={()=>onOpenProfile('Backups & data')}>Backups &amp; data</button></nav>}</div></div>
 <div className={framed?'panel calendar-panel calendar-main':'calendar-main'}>
 {view==='year'&&<div className="toolbar"><CalendarDateNavigation date={date} yearOnly={view==='year'} onChange={onNavigate}><span aria-live="polite">{heading}</span></CalendarDateNavigation><div className="navigation"><button aria-label={`Previous ${view}`} disabled={atStart} onClick={()=>onMove(-1)}>‹</button><button onClick={onToday}>Today</button><button aria-label={`Next ${view}`} disabled={atEnd} onClick={()=>onMove(1)}>›</button></div></div>}
 {view==='year'?<div className="year-months">{Array.from({length:12},(_,m)=><section key={m} className="year-month"><h3><button onClick={()=>onView('month',new Date(date.getFullYear(),m,1,12))}>{monthTitle.format(new Date(date.getFullYear(),m,1))}</button></h3>{cells(monthDates(date.getFullYear(),m),true)}</section>)}</div>:view==='month'?cells(monthDates(date.getFullYear(),date.getMonth(),true)):<HorizontalCalendar key={view} view={view} date={date} selected={selected} today={today} settings={settings} entrySummaries={entrySummaries} showNotes={showNotes} showIndicators={showIndicators} expandedShensha note={note} onDate={onDate} onMove={onMove} onToday={onToday} onNavigate={onNavigate} details={details} hideToolbar={view==='week'}/>}
 </div>
 {framed&&<aside className="panel month-side-details" aria-label="Selected day" data-mobile-open={detailsOpen}><button type="button" className="mobile-panel-toggle" aria-expanded={detailsOpen} aria-controls={`${panelId}-details`} onClick={()=>setClosedDetails(detailsOpen?selectedKey:null)}>{selected?full.format(selected):'Selected day'}<span aria-hidden="true">{detailsOpen?'−':'+'}</span></button><div className="selected-day-panel-body" id={`${panelId}-details`}>{selected?details:<p>Select a date to see its lunar date, saved note and Chart indicators here.</p>}</div></aside>}
 </section>
}
