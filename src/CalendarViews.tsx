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
export function CalendarViews({view,date,selected,today,onView,onDate,onMove,onToday,settings,note,details}:{settings:ShenshaSettings;note:(date:Date)=>string;details:ReactNode;view:CalendarView;date:Date;selected:Date|null;today:Date;onView:(view:CalendarView,date?:Date)=>void;onDate:(date:Date)=>void;onMove:(delta:number)=>void;onToday:()=>void}){
 const [monthDisplay,setMonthDisplay]=useState<'clean'|'contents'>(()=>{try{return localStorage.getItem('calendar182.month-display')==='clean'?'clean':'contents'}catch{return 'contents'}})
 function chooseMonthDisplay(value:'clean'|'contents'){setMonthDisplay(value);try{localStorage.setItem('calendar182.month-display',value)}catch{/* The control remains usable when storage is unavailable. */}}
 const start=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);start.setDate(start.getDate()-start.getDay())
 const week=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return d<min||d>max?null:d})
 const heading=view==='year'?String(date.getFullYear()):view==='month'?monthTitle.format(date):view==='day'?full.format(date):`${dateKey(week.find(d=>d) as Date)} – ${dateKey(week.filter(d=>d).at(-1) as Date)}`
 function cells(dates:(Date|null)[],compact=false){return <><div className="weekdays" aria-hidden="true">{weekdays.map(d=><span key={d}>{d}</span>)}</div><div className={`dates ${compact?'':`month-dates month-${monthDisplay}`}`}>
 {dates.map((d,i)=>{
  if(!d)return <span key={`blank-${i}`}/>
  const text=compact?'':note(d),labels=dateLabels(d)
  return <button key={dateKey(d)} className={`date ${selected&&dateKey(d)===dateKey(selected)?'selected':''} ${text?'has-note':''}`} aria-label={`${full.format(d)}, ${lunarLabel(d)}${!compact&&text?', has note':''}`} aria-current={dateKey(d)===dateKey(today)?'date':undefined} onClick={()=>onDate(d)}>
   {compact?<span>{d.getDate()}</span>:<>
    <span className="month-date-header"><span className="month-date-number">{d.getDate()}</span><small lang="zh-CN" className={labels.special.length?'special':undefined}>{labels.compact}</small></span>
    {monthDisplay==='contents'?<span className="month-cell-body"><DatePillarLine date={d} zone={settings.zone}/>{text&&<span className="month-note">{text}</span>}<ShenshaPreview date={d} settings={settings} month/></span>:text&&<span className="month-note-dot" aria-hidden="true">•</span>}
   </>}
  </button>
 })}</div></>}

 const atStart=view==='year'?date.getFullYear()===1901:view==='month'?date.getFullYear()===1901&&date.getMonth()===0:view==='week'?start<=min:dateKey(date)===dateKey(min)
 const atEnd=view==='year'?date.getFullYear()===2100:view==='month'?date.getFullYear()===2100&&date.getMonth()===11:view==='week'?new Date(start.getFullYear(),start.getMonth(),start.getDate()+6,12)>=max:dateKey(date)===dateKey(max)
 return <section className="panel calendar-panel" aria-label={`${view[0].toUpperCase()+view.slice(1)} calendar`}>
 <div className="view-switch" role="group" aria-label="Calendar view">{(['year','month','week','day'] as const).map(v=><button key={v} aria-pressed={v===view} onClick={()=>onView(v)}>{v[0].toUpperCase()+v.slice(1)}</button>)}</div>
 {(view==='month'||view==='year')&&<div className="toolbar"><h2 aria-live="polite">{heading}</h2><div className="navigation"><button aria-label={`Previous ${view}`} disabled={atStart} onClick={()=>onMove(-1)}>‹</button><button onClick={onToday}>Today</button><button aria-label={`Next ${view}`} disabled={atEnd} onClick={()=>onMove(1)}>›</button></div></div>}
 {view==='month'&&<div className="month-display" role="group" aria-label="Month display"><span>Display:</span><button aria-pressed={monthDisplay==='clean'} onClick={()=>chooseMonthDisplay('clean')}>Clean</button><button aria-pressed={monthDisplay==='contents'} onClick={()=>chooseMonthDisplay('contents')}>With contents</button></div>}
 {view==='year'?<div className="year-months">{Array.from({length:12},(_,m)=><section key={m} className="year-month"><h3><button onClick={()=>onView('month',new Date(date.getFullYear(),m,1,12))}>{monthTitle.format(new Date(date.getFullYear(),m,1))}</button></h3>{cells(monthDates(date.getFullYear(),m),true)}</section>)}</div>:view==='month'?cells(monthDates(date.getFullYear(),date.getMonth())):<HorizontalCalendar key={view} view={view} date={date} selected={selected} today={today} settings={settings} note={note} onDate={onDate} onMove={onMove} onToday={onToday} details={details}/>}
 </section>
}
