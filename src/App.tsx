import {DatePillars} from './DatePillars'
import {ShenshaDisplayProvider} from './ShenshaDisplay'
import {CalendarViews} from './CalendarViews'
import {shiftView} from './calendarNavigation'
import type {CalendarView} from './calendarNavigation'
import {lazy,Suspense,useContext,useEffect,useState} from 'react'
import {dateKey,dateLabels,lunarLabel,MIN_YEAR,MAX_YEAR} from './calendar'
import {NoteSearch} from './NoteSearch'
import {NoteSaveStatus} from './NoteSaveStatus'
import {NoteReadingPreview} from './NoteReadingPreview'
import {NoteHistory} from './NoteHistory'
import {BackupImport} from './BackupImport'
import {useNotes} from './useNotes'
import {StorageSettings} from './StorageSettings'
import {ComputerStorageContext} from './computerStorageContext'
import {useShensha} from './useShensha'
import {ShenshaSettingsPanel,ShenshaDay} from './ShenshaPanel'
import {PortableExports,PortableExportReminder} from './PortableExports'
import {ShenshaBackupPanel} from './ShenshaBackupPanel'
import './App.css'
const Education=lazy(()=>import('./Education').then(module=>({default:module.Education})))
const fullDate=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})
const computerStaging=import.meta.env.VITE_COMPUTER_SYNC==='1'
export default function App(){return <ShenshaDisplayProvider><CalendarApp/></ShenshaDisplayProvider>}
function CalendarApp(){

  const localTest=new URLSearchParams(location.search).get('testProfile')==='01'&&!computerStaging&&import.meta.env.VITE_SQLITE_CLOUD!=='1'
  const notebook=useNotes()
  const shensha=useShensha()
  const computerStorage=useContext(ComputerStorageContext)
  const [today,setToday]=useState(()=>new Date())
  const [shown,setShown]=useState(()=>new Date(today.getFullYear(),today.getMonth(),today.getDate(),12))
  const [selected,setSelected]=useState<Date|null>(null)
  const [profile,setProfile]=useState(()=>location.hash==='#shensha-settings')
  const [section,setSection]=useState(()=>location.hash==='#shensha-settings'?'Shensha settings':'Account')
  function openProfile(next:string){setSection(next);setProfile(true);if(next==='Shensha settings')history.replaceState(null,'','#shensha-settings');else if(location.hash==='#shensha-settings')history.replaceState(null,'',location.pathname+location.search)}
  function closeProfile(){setProfile(false);if(location.hash==='#shensha-settings')history.replaceState(null,'',location.pathname+location.search)}
  useEffect(()=>{const changed=()=>{if(location.hash==='#shensha-settings'){setSection('Shensha settings');setProfile(true)}};window.addEventListener('hashchange',changed);return()=>window.removeEventListener('hashchange',changed)},[])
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
  function move(delta:number){const date=shiftView(view==='week'&&selected?selected:shown,view,delta);setShown(date);setSelected(view==='day'||view==='week'?date:null);setWeekPreviewDate(null)}
  function goToday(monthOverview=false){const current=new Date();const date=new Date(current.getFullYear(),current.getMonth(),current.getDate(),12);setToday(current);setShown(date);setSelected(monthOverview?null:date);setView(monthOverview?'month':'day');setWeekPreviewDate(null);closeProfile()}
  const dayDetails=selected?<section tabIndex={-1} className="panel details" aria-live="polite"><h2>{fullDate.format(selected)}</h2><p lang="zh-CN">{lunarLabel(selected)}</p>{dateLabels(selected).special.length>0 && <p lang="zh-CN" className="special-detail">{dateLabels(selected).special.join(' · ')}</p>}{view==='day'&&<DatePillars date={selected} zone={shensha.saved.zone}/>} {view==='month'||view==='week'?<div className="saved-note"><h3>Daily note</h3><p className="note-full-text">{notebook.notes[dateKey(selected)]?.deleted?'No saved note for this date.':notebook.notes[dateKey(selected)]?.text||'No saved note for this date.'}</p></div>:<div className="note-editor"><textarea aria-label="Daily note" id="daily-note" maxLength={20000} rows={6} disabled={!notebook.ready || notebook.busy} value={notebook.drafts[dateKey(selected)]??(notebook.notes[dateKey(selected)]?.deleted?'':notebook.notes[dateKey(selected)]?.text||'')} onChange={event=>notebook.edit(dateKey(selected),event.target.value)} /><div className="note-actions"><button aria-describedby="note-save-status" aria-busy={notebook.busy} onClick={()=>void notebook.save()}>Save</button><NoteSaveStatus status={notebook.status} dirty={notebook.dirty}/></div><NoteReadingPreview text={notebook.drafts[dateKey(selected)]??(notebook.notes[dateKey(selected)]?.deleted?'':notebook.notes[dateKey(selected)]?.text||'')} dirty={notebook.drafts[dateKey(selected)]!==undefined&&notebook.drafts[dateKey(selected)]!==(notebook.notes[dateKey(selected)]?.deleted?'':notebook.notes[dateKey(selected)]?.text||'')}/><NoteHistory key={dateKey(selected)} date={dateKey(selected)} revision={notebook.notes[dateKey(selected)]?.operationId||''} disabled={!notebook.ready || notebook.busy} dirty={(notebook.drafts[dateKey(selected)]??'')!==(notebook.notes[dateKey(selected)]?.deleted?'':notebook.notes[dateKey(selected)]?.text||'') && notebook.drafts[dateKey(selected)]!==undefined} onRestore={text=>notebook.edit(dateKey(selected),text)}/></div>}<ShenshaDay dayOverride={view==='day'} date={selected} settings={shensha.saved} onSettings={()=>openProfile('Shensha settings')}/></section>:null
  return <div className="app">
    <header><a className="brand" href="#" onClick={event=>{event.preventDefault();goToday(true)}}><span aria-hidden="true">◫</span> Calendar</a><button onClick={()=>profile?closeProfile():setProfile(true)} aria-expanded={profile}>{profile?'Back to calendar':'Profile'}</button></header>
    {localTest&&<aside className="test-profile-banner"><strong>Test profile 01 · Fictional, local only</strong><p>Separate notes and settings. This is not a GitHub account and does not test real authentication or cloud synchronization.</p><a href={location.pathname+'#shensha-settings'}>Return to regular local workspace</a></aside>}
    <main><PortableExportReminder onSettings={()=>openProfile('Backups & data')}/>
    {profile?<div className="profile"><h1>Profile</h1><p>{computerStorage?.accountLabel|| (computerStorage?'Connected workspace':'This device')} · Your calendar, preferences and learning.</p>
      <nav className="profile-nav" aria-label="Profile sections">{['Account','Settings','Shensha settings','Backups & data','Help','Education','About'].map(name=><button key={name} aria-current={section===name?'page':undefined} onClick={()=>openProfile(name)}>{name}</button>)}</nav>
      <section className="panel" hidden={section!=='Account'} aria-label="Account"><h2>Account</h2>{!computerStorage&&!computerStaging&&!localTest&&<p><a className="button-link" href={location.pathname+'?testProfile=01#shensha-settings'}>Open isolated test profile 01</a></p>}<p>{computerStorage?.accountLabel|| (computerStorage?`Workspace: ${computerStorage.account}`:'This device · No account required.')}</p><p>{computerStorage?(computerStorage.enabled?'Synchronization is enabled. Unsaved drafts stay on this device.':'Synchronization is paused. Your saved changes remain on this device.'):'Your notes and preferences are stored in this browser at this address. Back up saved data before clearing browser storage.'}</p>{!computerStorage&&!computerStaging&&<div className="cloud-entry"><h3>Synchronize across devices</h3><p>Sign in with the same GitHub account on each device to use your separate cloud calendar. Initial access is limited to the project owner. Existing device and Mac notes are not transferred automatically.</p><a className="button-link" href={import.meta.env.BASE_URL+'cloud/'}>Open cloud calendar</a></div>}{computerStorage?.signOut&&<div className="note-actions"><button disabled={computerStorage.busy} onClick={()=>computerStorage.signOut?.(false)}>Sign out</button><button disabled={computerStorage.busy} onClick={()=>computerStorage.signOut?.(true)}>Sign out all devices</button></div>}</section>
      <section className="panel" hidden={section!=='Settings'} aria-label="Settings"><h2>Settings</h2><StorageSettings/><p>{computerStorage?.provider==='sqlitecloud'?(computerStorage.enabled?'Saved notes and Shensha settings synchronize with SQLite Cloud. Unsaved drafts remain on this device.':'Cloud sync is paused. Saved notes and pending edits remain on this device.'):computerStaging?(computerStorage?.enabled?'Test notes are saved on this device and synchronized with your computer. Export a backup before clearing browser data.':'Computer sync is paused. Notes and pending edits stay on this device. Export a backup before clearing browser data.'):'Notes are saved on this device only. No cloud service is connected. Export a backup before clearing browser data or changing devices.'}</p><button onClick={()=>openProfile('Shensha settings')}>Open Shensha settings · 神煞设置</button></section>
      <section className="panel shensha-settings-page" hidden={section!=='Shensha settings'} aria-label="Shensha settings page"><ShenshaSettingsPanel model={shensha}/><ShenshaBackupPanel model={shensha} exportOnly/></section>
      <section className="panel" hidden={section!=='Backups & data'} aria-label="Backups & data"><h2>Backups &amp; data</h2><PortableExports checkedSettings={shensha.checkedSaved} blocked={!notebook.ready||notebook.busy||notebook.dirty||shensha.dirty||shensha.busy||!shensha.ready}/><button disabled={!notebook.ready || notebook.busy} onClick={()=>void notebook.backup()}>Export notes backup</button><p>Backups contain plain-text notes and previous saved versions. Unsaved drafts are not exported. Save all drafts before importing. Import keeps existing notes unless you choose replacement.</p><BackupImport notes={notebook.notes} disabled={!notebook.ready || notebook.busy || notebook.dirty} restore={notebook.restore}/>{notebook.dirty && <p>Save all unsaved notes before importing.</p>}<ShenshaBackupPanel model={shensha}/></section>
      <section className="panel" hidden={section!=='Help'} aria-label="Help"><h2>Help</h2><h3>Move notes from Health Calendar</h3>
      <p>Calendar182 accepts Health Calendar’s Daymark version 1 JSON backups directly. No conversion is needed.</p>
      <ol>
        <li>Open Health Calendar in the browser/device and local mode or account containing your notes. Save all drafts. For account notes, finish synchronization and resolve conflicting versions first.</li>
        <li>In Health Calendar, go to Settings → Sync &amp; backups → Notes &amp; backups and export the JSON file. Local notes and account notes are separate; export each collection you want to keep.</li>
        <li>In Calendar182, export any existing notes first. Under Profile → Backups &amp; data → Import notes backup, select the Health Calendar JSON file.</li>
        <li>Review the note count and dates that already exist. Start with Keep existing notes. Compare different text on overlapping dates before choosing Replace with imported notes; import does not combine their text.</li>
        <li>Check several older and recent notes, then export a fresh Calendar182 backup. Keep the original Health Calendar backup.</li>
      </ol>
      <p>The Health Calendar export includes current saved, nondeleted notes. Drafts, deleted notes and unresolved alternative versions are excluded. Note text and Gregorian dates transfer directly. The creation timestamp is retained; the imported current version receives a new update timestamp.</p>
      <p>{computerStorage?'Imported notes are queued for synchronization when enabled and connected.':'Imported notes stay in this browser/device. Use the same browser and address to find them again.'} Shensha settings require a separate export and import.</p>
      <h3>Using the calendar</h3><p>The Calendar icon returns to the current Month overview, marking today with an underline and no selected date. Today opens the current date in Day view with its full details. Month offers Clean (dates and a dot for saved notes) or With contents (short notes followed by Shensha); the choice is remembered on this device. In Month or Week, tap a date to highlight it and read its full saved note and details below the grid. Notes here are read-only; open Day view to edit. Switching to Week shows Sunday–Saturday containing the selected date, or today if no date is selected. Week arrows and horizontal swipes move seven days, keeping the selected weekday. Tap the same date again, or choose Open Day view, to open Day view. Day swipes move one day; scroll vertically to read. Edit notes across dates, then choose Save once to save all changed notes on this device. Clearing a saved note and choosing Save deletes it while retaining history. Unsaved drafts remain while navigating, but save before closing or reloading. Shensha uses saved selections and the calculation time zone in Settings. Solid borders indicate 命; dashed borders indicate 运; dotted borders mean strength has not been chosen. Green is positive, red negative, gray neutral. 空亡 moderates rather than cancels other influences. Matches retain their natural colors and strength; no percentage reduction is assigned.</p></section>
      <section className="panel" hidden={section!=='Education'} aria-label="Education"><h2>Education</h2>{section==='Education'&&<Suspense fallback={<p role="status">Opening tutorials…</p>}><Education/></Suspense>}</section>
      <section className="panel" hidden={section!=='About'} aria-label="About"><h2>About Calendar182</h2><p>Calendar182 is an independent application. The existing Health Calendar remains separate.</p><p>Date range: 1901–2100.</p><p>Chinese lunar dates, traditional festivals and solar terms use the UTC+8 calendar reference. Today and Gregorian dates follow your device. Festival labels do not indicate official days off.</p><p>Shensha uses manually selected targets, not birth-chart inference. Year changes at 立春 and month at the twelve 节, using estimated solar-term times at local noon. Day changes at midnight. This is traditional rule matching, not a prediction. Full conventions are available in Settings.</p></section>
    </div>:<>
      <CalendarViews settings={shensha.saved} details={dayDetails} note={date=>notebook.drafts[dateKey(date)]??(notebook.notes[dateKey(date)]?.deleted?'':notebook.notes[dateKey(date)]?.text||'')} view={view} date={shown} selected={selected} today={today} onView={changeView} onDate={openDate} onMove={move} onToday={()=>goToday()}/>

      {view==='year'&&dayDetails}
      {view==='month'&&selected&&<div className="month-details"><button onClick={()=>changeView('day',selected)}>Open Day view</button>{dayDetails}</div>}
      {view==='week'&&weekPreviewDate&&selected&&<div className="week-details"><button onClick={()=>changeView('day',selected)}>Open Day view</button>{dayDetails}</div>}
      <form className="find-date" onSubmit={event=>{event.preventDefault();const [year,month,day]=findDate.split('-').map(Number);const date=new Date(year,month-1,day,12);if(dateKey(date)!==findDate || year<MIN_YEAR || year>MAX_YEAR)return;setShown(new Date(year,month-1,day,12));setSelected(date)}}><label htmlFor="find-date">Find date</label><input id="find-date" type="date" required min="1901-01-01" max="2100-12-31" value={findDate} onChange={event=>setFindDate(event.target.value)}/><button type="submit">Show date</button></form>
      <NoteSearch notes={notebook.notes} onOpen={key=>{const [year,month,day]=key.split('-').map(Number);setSelected(new Date(year,month-1,day,12));setShown(new Date(year,month-1,day,12));setView('day');setProfile(false)}}/>
    </>}
    {(profile||view!=='day'||!selected)&&<p className="notebook-status" role="status">{notebook.status}</p>}{notebook.dirty&&notebook.peerChanged&&<p role="status">Saved notes changed in another tab. Your unsaved draft is kept here; save it explicitly when ready.</p>}</main><footer>Calendar <span>Gregorian + Lunar</span></footer>
  </div>
}
