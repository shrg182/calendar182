import {CalendarEntryPreview,type CalendarEntrySummary} from './CalendarEntryPreview'
import {splitNoteTitle} from './noteTitle'
import {startFor,weekHeading} from './calendarWeek'
import {CalendarDateNavigation} from './CalendarDateNavigation'
import {DatePillarLine} from './DatePillars'
import {useEffect,useMemo,useRef} from 'react'
import type {ReactNode,PointerEvent,WheelEvent} from 'react'
import {dateKey,dateLabels} from './calendar'
import {shiftView} from './calendarNavigation'
import {ShenshaPreview} from './ShenshaPreview'
import type {ShenshaSettings} from './shensha'
const full=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})
const compact=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric'})
const short=new Intl.DateTimeFormat('en-US',{weekday:'short'})
const min=new Date(1901,0,1,12),lastStart=new Date(2100,11,25,12)

export function HorizontalCalendar({view,date,selected,today,settings,note,onDate,onMove,onToday,onNavigate,details,showNotes=true,showIndicators=true,expandedShensha=false,hideToolbar=false,entrySummaries}:{entrySummaries:(date:Date)=>CalendarEntrySummary[];showNotes?:boolean;showIndicators?:boolean;hideToolbar?:boolean;expandedShensha?:boolean;view:'day'|'week';date:Date;selected:Date|null;today:Date;settings:ShenshaSettings;note:(date:Date)=>string;onDate:(date:Date)=>void;onMove:(delta:number)=>void;onToday:()=>void;onNavigate:(date:Date)=>void;details:ReactNode}){
 const weekScroll=useRef<HTMLDivElement>(null)
 const active=selected||date
 const activeKey=dateKey(active)
 useEffect(()=>{const container=weekScroll.current;const cell=container?.querySelector<HTMLElement>(`[data-date="${activeKey}"]`);if(container&&cell)container.scrollLeft+=cell.getBoundingClientRect().left-container.getBoundingClientRect().left-(container.clientWidth-cell.clientWidth)/2},[activeKey,view])
 const start=useMemo(()=>startFor(date),[date])
 const pointer=useRef<{x:number;y:number;id:number}|null>(null),wheelTime=useRef(0),ignoreClick=useRef(false)
 const dates=useMemo(()=>Array.from({length:7},(_,i)=>shiftView(start,'day',i)),[start])
 const atStart=view==='day'?dateKey(active)==='1901-01-01':start<=min
 const atEnd=view==='day'?dateKey(active)==='2100-12-31':start>=lastStart
 function move(delta:number){if(delta<0?atStart:atEnd)return;onMove(delta)}
 function interactive(target:EventTarget|null){return target instanceof Element&&Boolean(target.closest('input,textarea,select,[contenteditable="true"],.note-editor,.note-text-editor,.entry-note-card,.entry-collection-actions,.day-entry-tools,button,a,summary,.history,.week-scroll'))}
 function down(e:PointerEvent){if(interactive(e.target)||e.button!==0)return;pointer.current={x:e.clientX,y:e.clientY,id:e.pointerId};ignoreClick.current=false}
 function up(e:PointerEvent){const p=pointer.current;pointer.current=null;if(!p||p.id!==e.pointerId)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5){ignoreClick.current=true;move(dx<0?1:-1)}}
 function wheel(e:WheelEvent){if(interactive(e.target)||Math.abs(e.deltaX)<25||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;const now=Date.now();if(now-wheelTime.current>450){wheelTime.current=now;move(e.deltaX>0?1:-1)}}
 return <div className={`horizontal-calendar horizontal-${view}`}>
 {!hideToolbar&&<div className="toolbar horizontal-toolbar"><CalendarDateNavigation date={active} onChange={onNavigate}><h2 aria-live="polite" aria-label={view==='day'?full.format(active):weekHeading(start,dates[6])}><span className="wide-date" aria-hidden="true">{view==='day'?full.format(active):weekHeading(start,dates[6])}</span><span className="compact-date" aria-hidden="true">{view==='day'?compact.format(active):weekHeading(start,dates[6])}</span></h2></CalendarDateNavigation><div className="navigation"><button aria-label={`Previous ${view}`} disabled={atStart} onClick={()=>move(-1)}>‹</button><button onClick={onToday}>Today</button><button aria-label={`Next ${view}`} disabled={atEnd} onClick={()=>move(1)}>›</button></div></div>}

 <div className="horizontal-swipe" role="region" aria-label={`Swipe ${view} calendar`} tabIndex={0} onPointerDown={down} onPointerUp={up} onPointerCancel={()=>{pointer.current=null}} onWheel={wheel} onClickCapture={e=>{if(ignoreClick.current){ignoreClick.current=false;e.preventDefault();e.stopPropagation()}}} onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}}}>
 {view==='week'&&<div ref={weekScroll} className="week-scroll" role="region" aria-label="Week dates; scroll horizontally to see all seven days" tabIndex={0}><div className="rolling-week">{dates.map(d=><article key={dateKey(d)} className={`week-column ${dateKey(d)===dateKey(active)?'chosen':''}`} data-date={dateKey(d)}><button aria-label={`Select ${dateKey(d)}`} aria-pressed={dateKey(d)===dateKey(active)} aria-current={dateKey(d)===dateKey(today)?'date':undefined} onClick={()=>onDate(d)}><small>{short.format(d)}</small><strong>{d.getMonth()+1}/{d.getDate()}</strong><small className="week-lunar">{dateLabels(d).compact}</small></button><div className="week-preview"><DatePillarLine date={d} zone={settings.zone}/>{showNotes&&(entrySummaries(d).length?<div className="calendar-entry-summaries">{entrySummaries(d).map((entry,index)=><CalendarEntryPreview key={index} entry={entry}/>)}</div>:<>{splitNoteTitle(note(d)).title&&<strong className="week-note-title">{splitNoteTitle(note(d)).title}</strong>}{splitNoteTitle(note(d)).body&&<p className="week-note">{splitNoteTitle(note(d)).body}</p>}</>)}{showIndicators&&<ShenshaPreview date={d} settings={settings} expanded={expandedShensha}/>}</div></article>)}</div></div>}
 {view==='day'&&<div className="focused-day" data-focused-date={dateKey(active)}>{details}</div>}
 </div></div>
}
