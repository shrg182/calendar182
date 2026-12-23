import {splitNoteTitle} from './noteTitle'
import {CalendarDateNavigation} from './CalendarDateNavigation'
import {storageScope} from './notes'
import {DatePillarLine} from './DatePillars'
import {ShenshaPreview} from './ShenshaPreview'
import {HorizontalCalendar} from './HorizontalCalendar'
import {useState} from 'react'
import type {ReactNode} from 'react'
import type {ShenshaSettings} from './shensha'
import {dateKey,dateLabels,lunarLabel,monthDates} from './calendar'
import type {CalendarView} from './calendarNavigation'
const full=new Intl.DateTimeFormat('en-US',{dateStyle:'full'})
const monthTitle=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric'})
const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const min=new Date(1901,0,1,12),max=new Date(2100,11,31,12)
export function CalendarViews({view,date,selected,today,onView,onDate,onMove,onToday,onNavigate,onOpenProfile,onSearchNotes,settings,note,details}:{settings:ShenshaSettings;note:(date:Date)=>string;details:ReactNode;view:CalendarView;date:Date;selected:Date|null;today:Date;onView:(view:CalendarView,date?:Date)=>void;onDate:(date:Date)=>void;onMove:(delta:number)=>void;onToday:()=>void;onNavigate:(date:Date)=>void;onOpenProfile:(section:string)=>void;onSearchNotes:()=>void}){
 const framed=view==='month'||view==='week'
 const [monthDisplay,setMonthDisplay]=useState<'clean'|'contents'>(()=>{try{return localStorage.getItem('calendar182.month-display')==='clean'?'clean':'contents'}catch{return 'contents'}})
 function chooseMonthDisplay(value:'clean'|'contents'){setMonthDisplay(value);try{localStorage.setItem('calendar182.month-display',value)}catch{/* The control remains usable when storage is unavailable. */}}
 const expansionKey=`calendar182.shensha.expanded.v1:${storageScope()}`
 const [expandedViews,setExpandedViews]=useState(()=>{try{const saved=JSON.parse(localStorage.getItem(expansionKey)||'null');return {month:saved?.month===true,week:saved?.week===true}}catch{return {month:false,week:false}}})
 function toggleExpansion(){if(view!=='month'&&view!=='week')return;const next={...expandedViews,[view]:!expandedViews[view]};setExpandedViews(next);try{localStorage.setItem(expansionKey,JSON.stringify(next))}catch{/* The toggle remains usable for this visit. */}}
 const expanded=view==='month'?expandedViews.month:view==='week'?expandedViews.week:false
 const start=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);start.setDate(start.getDate()-start.getDay())
 const week=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return d<min||d>max?null:d})
 const heading=view==='year'?String(date.getFullYear()):view==='month'?monthTitle.format(date):view==='day'?full.format(date):`${dateKey(week.find(d=>d) as Date)} – ${dateKey(week.filter(d=>d).at(-1) as Date)}`
 function cells(dates:(Date|null)[],compact=false){return <><div className="weekdays" aria-hidden="true">{weekdays.map(d=><span key={d}>{d}</span>)}</div><div className={`dates ${compact?'':`month-dates month-${monthDisplay}`}`}>
 {dates.map((d,i)=>{
  if(!d)return <span key={`blank-${i}`}/>
  const text=compact?'':note(d),labels=dateLabels(d),content=splitNoteTitle(text)
  return <button key={dateKey(d)} data-weekend={d.getDay()===0||d.getDay()===6?true:undefined} className={`date ${selected&&dateKey(d)===dateKey(selected)?'selected':''} ${text?'has-note':''}`} aria-label={`${full.format(d)}, ${lunarLabel(d)}${!compact&&text?', has note':''}`} aria-current={dateKey(d)===dateKey(today)?'date':undefined} onClick={()=>onDate(d)}>
   {compact?<span>{d.getDate()}</span>:<>
    <span className="month-date-header"><span className="month-date-number">{d.getDate()}</span><small lang="zh-CN" className={labels.special.length?'special':undefined}>{labels.compact}</small></span>
    {monthDisplay==='contents'?<span className="month-cell-body"><DatePillarLine date={d} zone={settings.zone}/>{content.title&&<strong className="month-note-title">{content.title}</strong>}{content.body&&<span className="month-note">{content.body}</span>}<ShenshaPreview date={d} settings={settings} month expanded={expanded}/></span>:text&&<span className="month-note-dot" aria-hidden="true">•</span>}
   </>}
  </button>
 })}</div></>}

 const atStart=view==='year'?date.getFullYear()===1901:view==='month'?date.getFullYear()===1901&&date.getMonth()===0:view==='week'?start<=min:dateKey(date)===dateKey(min)
 const atEnd=view==='year'?date.getFullYear()===2100:view==='month'?date.getFullYear()===2100&&date.getMonth()===11:view==='week'?new Date(start.getFullYear(),start.getMonth(),start.getDate()+6,12)>=max:dateKey(date)===dateKey(max)
 return <section className={framed?`month-workspace ${view}-workspace`:'panel calendar-panel'} aria-label={`${view[0].toUpperCase()+view.slice(1)} calendar`}>
 <div className="view-switch calendar-mode-nav" role="group" aria-label="Calendar view">{(['year','month','week','day'] as const).map(v=><button key={v} aria-pressed={v===view} onClick={()=>onView(v)}>{v[0].toUpperCase()+v.slice(1)}</button>)}{view==='month'&&<div className="month-view-controls sidebar-content-controls"><span className="sidebar-content-label">Content</span><div className="month-display" role="group" aria-label="Month display"><button aria-pressed={monthDisplay==='clean'} onClick={()=>chooseMonthDisplay('clean')}>Clean</button><button aria-pressed={monthDisplay==='contents'} onClick={()=>chooseMonthDisplay('contents')}>With contents</button></div>{monthDisplay==='contents'&&<div className="shensha-expand-controls"><button type="button" aria-pressed={expanded} onClick={toggleExpansion}>{expanded?'Collapse chart indicators':'Expand all chart indicators'}</button></div>}</div>}
 {view==='week'&&<div className="shensha-expand-controls sidebar-week-content"><button type="button" aria-pressed={expanded} onClick={toggleExpansion}>{expanded?'Collapse chart indicators':'Expand all chart indicators'}</button></div>}{framed&&<nav className="calendar-shortcuts" aria-label="Calendar shortcuts"><span>Tools</span><button type="button" onClick={()=>onOpenProfile('Chart indicator settings')}>Chart indicator settings</button><button type="button" onClick={onSearchNotes}>Search notes</button><button type="button" onClick={()=>onOpenProfile('Backups & data')}>Backups &amp; data</button></nav>}</div>
 <div className={framed?'panel calendar-panel calendar-main':'calendar-main'}>
 {view==='year'&&<div className="toolbar"><CalendarDateNavigation date={date} yearOnly={view==='year'} onChange={onNavigate}><span aria-live="polite">{heading}</span></CalendarDateNavigation><div className="navigation"><button aria-label={`Previous ${view}`} disabled={atStart} onClick={()=>onMove(-1)}>‹</button><button onClick={onToday}>Today</button><button aria-label={`Next ${view}`} disabled={atEnd} onClick={()=>onMove(1)}>›</button></div></div>}
 {view==='year'?<div className="year-months">{Array.from({length:12},(_,m)=><section key={m} className="year-month"><h3><button onClick={()=>onView('month',new Date(date.getFullYear(),m,1,12))}>{monthTitle.format(new Date(date.getFullYear(),m,1))}</button></h3>{cells(monthDates(date.getFullYear(),m),true)}</section>)}</div>:view==='month'?cells(monthDates(date.getFullYear(),date.getMonth())):<HorizontalCalendar key={view} view={view} date={date} selected={selected} today={today} settings={settings} expandedShensha={expanded} note={note} onDate={onDate} onMove={onMove} onToday={onToday} onNavigate={onNavigate} details={details} hideToolbar={view==='week'}/>}
 </div>
 {framed&&<aside className="panel month-side-details" aria-label="Selected day">{selected?details:<p>Select a date to see its lunar date, saved note and Chart indicators here.</p>}</aside>}
 </section>
}
