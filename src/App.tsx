import {CalendarViews} from './CalendarViews'
import {shiftView} from './calendarNavigation'
import type {CalendarView} from './calendarNavigation'
import {useContext,useState} from 'react'
import {dateKey,dateLabels,lunarLabel,MIN_YEAR,MAX_YEAR} from './calendar'
import {NoteSearch} from './NoteSearch'
import {NoteHistory} from './NoteHistory'
import {BackupImport} from './BackupImport'
import {useNotes} from './useNotes'
import {StorageSettings} from './StorageSettings'
import {ComputerStorageContext} from './computerStorageContext'
import {useShensha} from './useShensha'
import {ShenshaSettingsPanel,ShenshaDay} from './ShenshaPanel'
import {PortableExports,PortableExportReminder} from './PortableExports'
import './App.css'
const fullDate=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})
const computerStaging=import.meta.env.VITE_COMPUTER_SYNC==='1'
export default function App(){

  const notebook=useNotes()
  const shensha=useShensha()
  const computerStorage=useContext(ComputerStorageContext)
  const [today,setToday]=useState(()=>new Date())
  const [shown,setShown]=useState(()=>new Date(today.getFullYear(),today.getMonth(),today.getDate(),12))
  const [selected,setSelected]=useState<Date|null>(null)
  const [settings,setSettings]=useState(false)
  const [findDate,setFindDate]=useState(()=>dateKey(new Date()))
  const [view,setView]=useState<CalendarView>('month')
  const [weekPreviewDate,setWeekPreviewDate]=useState<string|null>(null)
  function openDate(date:Date){
    if(view==='week'){
      setSelected(date)
      if(weekPreviewDate===dateKey(date)){setShown(date);setView('day');setWeekPreviewDate(null)}
      else setWeekPreviewDate(dateKey(date))
      return
    }
    if(view==='month'&&selected&&dateKey(selected)===dateKey(date)){setShown(date);setView('day');return}
    if(view==='month'||view==='year')setShown(date)
    setSelected(date)
  }
  function changeView(next:CalendarView,date?:Date){setWeekPreviewDate(null);const focus=date||selected||(next==='week'?today:shown);setView(next);setShown(focus);if(next==='day'||next==='week')setSelected(focus)}
  function move(delta:number){const date=shiftView(shown,view,delta);setShown(date);setSelected(view==='day'?date:null)}
  const dayDetails=selected?<section tabIndex={-1} className="panel details" aria-live="polite"><h2>{fullDate.format(selected)}</h2><p lang="zh-CN">{lunarLabel(selected)}</p>{dateLabels(selected).special.length>0 && <p lang="zh-CN" className="special-detail">{dateLabels(selected).special.join(' · ')}</p>}{view==='month'||view==='week'?<div className="saved-note"><h3>Daily note</h3><p className="note-full-text">{notebook.notes[dateKey(selected)]?.deleted?'No saved note for this date.':notebook.notes[dateKey(selected)]?.text||'No saved note for this date.'}</p></div>:<div className="note-editor"><textarea aria-label="Daily note" id="daily-note" maxLength={20000} rows={6} disabled={!notebook.ready || notebook.busy} value={notebook.drafts[dateKey(selected)]??(notebook.notes[dateKey(selected)]?.deleted?'':notebook.notes[dateKey(selected)]?.text||'')} onChange={event=>notebook.edit(dateKey(selected),event.target.value)} /><div className="note-actions"><button aria-describedby="note-save-status" aria-busy={notebook.busy} onClick={()=>void notebook.save()}>Save</button><p id="note-save-status" className="notebook-status" role="status">{notebook.status||'No unsaved note changes.'}</p></div><NoteHistory key={dateKey(selected)} date={dateKey(selected)} revision={notebook.notes[dateKey(selected)]?.operationId||''} disabled={!notebook.ready || notebook.busy} dirty={(notebook.drafts[dateKey(selected)]??'')!==(notebook.notes[dateKey(selected)]?.deleted?'':notebook.notes[dateKey(selected)]?.text||'') && notebook.drafts[dateKey(selected)]!==undefined} onRestore={text=>notebook.edit(dateKey(selected),text)}/></div>}<ShenshaDay date={selected} settings={shensha.saved} onSettings={()=>setSettings(true)}/></section>:null
  return <div className="app">
    <header><a className="brand" href="#" onClick={()=>setSettings(false)}><span aria-hidden="true">◫</span> Calendar</a><button onClick={()=>setSettings(!settings)} aria-expanded={settings}>{settings?'Back to calendar':'Settings'}</button></header>
    <main><PortableExportReminder onSettings={()=>setSettings(true)}/>{settings && <h1 className="settings-title">Settings</h1>}
    {settings?<section className="panel"><h2>Data & synchronization</h2><StorageSettings/><PortableExports checkedSettings={shensha.checkedSaved} blocked={!notebook.ready||notebook.busy||notebook.dirty||shensha.dirty||shensha.busy||!shensha.ready}/><p>{computerStorage?.provider==='sqlitecloud'?(computerStorage.enabled?'Saved notes and Shensha settings synchronize with SQLite Cloud. Unsaved drafts remain on this device.':'Cloud sync is paused. Saved notes and pending edits remain on this device.'):computerStaging?(computerStorage?.enabled?'Test notes are saved on this device and synchronized with your computer. Export a backup before clearing browser data.':'Computer sync is paused. Notes and pending edits stay on this device. Export a backup before clearing browser data.'):'Notes are saved on this device only. No cloud service is connected. Export a backup before clearing browser data or changing devices.'}</p><button disabled={!notebook.ready || notebook.busy} onClick={()=>void notebook.backup()}>Export notes backup</button><p>Backups contain plain-text notes and previous saved versions. Unsaved drafts are not exported. Save all drafts before importing. Import keeps existing notes unless you choose replacement.</p><BackupImport notes={notebook.notes} disabled={!notebook.ready || notebook.busy || notebook.dirty} restore={notebook.restore}/>{notebook.dirty && <p>Save all unsaved notes before importing.</p>}<NoteSearch notes={notebook.notes} onOpen={key=>{const [year,month,day]=key.split('-').map(Number);setSelected(new Date(year,month-1,day,12));setShown(new Date(year,month-1,day,12));setView('day');setSettings(false)}}/><ShenshaSettingsPanel model={shensha}/><h2>About Calendar</h2><p>Calendar182 is an independent application. The existing Health Calendar remains separate.</p><h2>Help</h2><h3>Move notes from Health Calendar</h3>
      <p>Calendar182 accepts Health Calendar’s Daymark version 1 JSON backups directly. No conversion is needed.</p>
      <ol>
        <li>Open Health Calendar in the browser/device and local mode or account containing your notes. Save all drafts. For account notes, finish synchronization and resolve conflicting versions first.</li>
        <li>In Health Calendar, go to Settings → Sync &amp; backups → Notes &amp; backups and export the JSON file. Local notes and account notes are separate; export each collection you want to keep.</li>
        <li>In Calendar182, export any existing notes first. Under Settings → Data &amp; synchronization → Import notes backup, select the Health Calendar JSON file.</li>
        <li>Review the note count and dates that already exist. Start with Keep existing notes. Compare different text on overlapping dates before choosing Replace with imported notes; import does not combine their text.</li>
        <li>Check several older and recent notes, then export a fresh Calendar182 backup. Keep the original Health Calendar backup.</li>
      </ol>
      <p>The Health Calendar export includes current saved, nondeleted notes. Drafts, deleted notes and unresolved alternative versions are excluded. Note text and Gregorian dates transfer directly. The creation timestamp is retained; the imported current version receives a new update timestamp.</p>
      <p>{computerStaging?'Imported notes are queued for computer synchronization, which runs when enabled and connected.':'Imported notes stay in this browser/device. Use the same browser and address to find them again.'} Shensha settings require a separate export and import.</p>
      <h3>Using the calendar</h3><p>Month initially marks today with an underline and no selected date. In Month or Week, tap a date to highlight it and read its full saved note and details below the grid. Notes here are read-only; open Day view to edit. Switching to Week shows Sunday–Saturday containing the selected date, or today if no date is selected. Swipe horizontally in Week to move the seven-day window one day at a time. Tap the same date again, or choose Open Day view, to open Day view. Day swipes move one day; scroll vertically to read. Edit notes across dates, then choose Save once to save all changed notes on this device. Clearing a saved note and choosing Save deletes it while retaining history. Unsaved drafts remain while navigating, but save before closing or reloading. Shensha uses saved selections and the calculation time zone in Settings. Solid borders indicate 命; dashed borders indicate 运; dotted borders mean strength has not been chosen. Green is positive, red negative, gray neutral. 空亡 moderates rather than cancels other influences. Matches retain their natural colors and strength; no percentage reduction is assigned.</p><p>Date range: 1901–2100.</p><p>Chinese lunar dates, traditional festivals and solar terms use the UTC+8 calendar reference. Today and Gregorian dates follow your device. Festival labels do not indicate official days off.</p></section>:<>
      <CalendarViews settings={shensha.saved} details={dayDetails} note={date=>notebook.drafts[dateKey(date)]??(notebook.notes[dateKey(date)]?.deleted?'':notebook.notes[dateKey(date)]?.text||'')} view={view} date={shown} selected={selected} today={today} onView={changeView} onDate={openDate} onMove={move} onToday={()=>{const current=new Date();setToday(current);setShown(current);setSelected(current)}}/>

      {view==='year'&&dayDetails}
      {view==='month'&&selected&&<div className="month-details"><button onClick={()=>changeView('day',selected)}>Open Day view</button>{dayDetails}</div>}
      {view==='week'&&weekPreviewDate&&selected&&<div className="week-details"><button onClick={()=>changeView('day',selected)}>Open Day view</button>{dayDetails}</div>}
      <form className="find-date" onSubmit={event=>{event.preventDefault();const [year,month,day]=findDate.split('-').map(Number);const date=new Date(year,month-1,day,12);if(dateKey(date)!==findDate || year<MIN_YEAR || year>MAX_YEAR)return;setShown(new Date(year,month-1,day,12));setSelected(date)}}><label htmlFor="find-date">Find date</label><input id="find-date" type="date" required min="1901-01-01" max="2100-12-31" value={findDate} onChange={event=>setFindDate(event.target.value)}/><button type="submit">Show date</button></form>
    </>}
    {(settings||view!=='day'||!selected)&&<p className="notebook-status" role="status">{notebook.status}</p>}{notebook.dirty&&notebook.peerChanged&&<p role="status">Saved notes changed in another tab. Your unsaved draft is kept here; save it explicitly when ready.</p>}</main><footer>Calendar <span>Gregorian + Lunar</span></footer>
  </div>
}
