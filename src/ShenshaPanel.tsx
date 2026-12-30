import {ShenshaBackupPanel} from './ShenshaBackupPanel'
import {Context as DisplayContext} from './shenshaDisplayState'
import type {Display} from './shenshaDisplayState'
import {ShenshaDisplayControls} from './ShenshaDisplay'
import {useShenshaDisplay,visibleOrigin} from './shenshaDisplayState'
import {dateKey} from './calendar'
import {reviewedIds} from './fourPillarShensha'
import {FourPillarShensha} from './FourPillarCheckPanel'
import {ComputerStorageContext} from './computerStorageContext'
import {useContext,useRef,useState} from 'react'
import {useShensha} from './useShensha'
import {contextForDate,evaluate,items,shenshaName,targetsFor,originLabels,encounteredTargets,effectFor,emptySettings,stems,branches} from './shensha'
import type {ItemId,ShenshaSettings} from './shensha'
type Model=ReturnType<typeof useShensha>
function ShenshaSyncControls({model}:{model:Model}){
 const control=useContext(ComputerStorageContext)
 let message='Saved on this device only.'
 if(model.computer&&control){
  message=model.syncState==='loading'?'Loading saved settings…':model.syncState==='conflict'?'Settings need conflict review below.':!control.enabled?'Sync paused. Saved settings stay on this device.':control.syncing?'Syncing saved settings…':control.syncError?`Sync unavailable. Saved settings are retained. ${control.syncError}`:model.syncState==='pending'?'Saved on this device · waiting to sync.':model.syncState==='synced'?'Chart settings synced.':'Saved on this device · no settings uploaded yet.'
 }
 return <div className="shensha-sync-controls">{model.computer&&control&&<button type="button" aria-label="Sync Chart indicators now" disabled={!model.ready||model.busy||!control.canSync} onClick={control.syncNow}>Sync now</button>}<p role="status" aria-label="Chart indicators synchronization status">{message}</p></div>
}
function ShenshaSettingRow({id,name,kind,model}:{id:ItemId;name:string;kind:'regular'|'custom';model:Model}){
 const [query,setQuery]=useState(''),[open,setOpen]=useState(false)
 const summary=useRef<HTMLElement|null>(null)
 const display=useShenshaDisplay()
 const rule=model.draft.selections[id]
 function update(changes:Partial<typeof rule>){model.setDraft({...model.draft,selections:{...model.draft.selections,[id]:{...rule,...changes}}})}
 const allowed=targetsFor(id),filtered=allowed.filter(target=>target.includes(query.trim()))
 const groups=[['天干 · Heavenly stems',filtered.filter(t=>stems.includes(t))],['地支 · Earthly branches',filtered.filter(t=>branches.includes(t))],['干支 · Stem–branch pairs',filtered.filter(t=>t.length===2)]] as const
 return <div className="shensha-picker shensha-setting-row" data-setting={id}>
 <div className="shensha-row-controls">{kind==='custom'?<div className="shensha-check shensha-custom-heading"><input type="checkbox" aria-label={name} checked={rule.enabled} onChange={e=>update({enabled:e.target.checked})}/><input className="shensha-custom-name" type="text" aria-label={`${name} name`} maxLength={40} value={rule.name||''} placeholder="自定义" onChange={event=>update({name:event.target.value})}/></div>:<label className="shensha-check"><input type="checkbox" checked={rule.enabled} onChange={e=>update({enabled:e.target.checked})}/>{name}</label>}
 <div className="shensha-choice-pair" role="group" aria-label={`${name} 命 / 运`}>{(['ming','yun'] as const).map(origin=><label key={origin}><input type="checkbox" aria-label={`${name} ${origin==='ming'?'命':'运'}`} disabled={!display[origin]} checked={rule.origin===origin} onChange={event=>update({origin:event.target.checked?origin:'unclassified'})}/>{origin==='ming'?'命':'运'}</label>)}</div>
 {<div className="shensha-custom-choices" role="group" aria-label={`${name} Positive / Negative / Neutral`}><span>Nature · 性质</span>{(['positive','negative','neutral'] as const).map(effect=><label key={effect}><input type="checkbox" aria-label={`${name} ${effect}`} checked={effectFor(id,model.draft)===effect} onChange={event=>update({effect:event.target.checked?effect:'unclassified'})}/>{effect==='positive'?'Positive':effect==='negative'?'Negative':'Neutral'}</label>)}</div>}</div>
 <div className="shensha-target-picker"><div className="shensha-chips" aria-label={`${name} selected targets`}>{rule.targets.length?rule.targets.map(target=><button className="shensha-chip" type="button" key={target} aria-label={`${name} remove ${target}`} onClick={()=>{update({targets:rule.targets.filter(t=>t!==target)});summary.current?.focus()}}>{target}<span aria-hidden="true"> ×</span></button>):<span className="shensha-no-targets">No targets selected</span>}</div>
 <details open={open} onToggle={event=>setOpen(event.currentTarget.open)}><summary ref={summary} aria-label={`${name} · Choose targets`} onKeyDown={event=>{if(event.key==='Escape'){setOpen(false);summary.current?.focus()}}}>Choose targets <span className="shensha-target-count">({rule.targets.length})</span></summary>
 <div className="shensha-options" onKeyDown={event=>{if(event.key==='Escape'){setOpen(false);summary.current?.focus()}}}><label>Search {name} targets<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="甲、子、甲子…" autoComplete="off" spellCheck={false}/></label>
 {groups.filter(([,targets])=>targets.length).map(([label,targets])=><fieldset key={label}><legend>{label}</legend><div className="shensha-targets">{targets.map(target=><label key={target}><input type="checkbox" aria-label={target} checked={rule.targets.includes(target)} onChange={e=>update({targets:e.target.checked?[...rule.targets,target]:rule.targets.filter(t=>t!==target)})}/>{target}</label>)}</div></fieldset>)}
 {!filtered.length&&<p role="status">No matching targets.</p>}</div></details>
 </div></div>
}
export function ShenshaSettingsPanel({model}:{model:Model}){
 const [search,setSearch]=useState('')
 const controlsRef=useRef<HTMLElement|null>(null)
 const display=useContext(DisplayContext)
 const [pendingDefaults,setPendingDefaults]=useState<Display['defaults']|undefined>()
 async function save(){if(await model.save()){if(pendingDefaults)display.set({...display.value,defaults:pendingDefaults});setPendingDefaults(undefined)}}
 async function reload(){if(pendingDefaults&&!model.dirty&&!window.confirm('Discard the unsaved reset and load saved settings?'))return;if(await model.reload())setPendingDefaults(undefined)}
 function resetAll(){
  if(!window.confirm('Reset all Chart settings in the editor? Clear four pillars, 旬, all selections, targets, nature choices and custom names; use the device time zone and restore calendar 命／运 defaults to On. Notes, account details and date-specific overrides are kept. Save to apply, or Load to undo.'))return
  const next=emptySettings();next.xun='';for(const [id] of items)next.selections[id].effect='unclassified'
  model.setDraft(next);setPendingDefaults({ming:true,yun:true});setSearch('')
 }
 function resetSelections(){
  if(!window.confirm('Uncheck all Chart indicators items and clear their targets and 命／运 choices in the editor? All nature choices and custom names will also be cleared. Pillar inputs, 旬 and time zone will be kept. Changes take effect only after Save.'))return
  const selections={...model.draft.selections}
  for(const [id] of items){selections[id]={enabled:false,targets:[],effect:'unclassified'}}
  model.setDraft({...model.draft,selections})
 }
 function describe(value:ShenshaSettings){return <><p>Time zone: {value.zone||'Device time zone'}</p><p>Four pillars: {Object.values(value.birth).filter(Boolean).join('、')||'None'} · 空亡用旬: {value.xun||'未输入'}</p><ul>{items.map(([id])=>{const rule=value.selections[id];return <li key={id}>{shenshaName(id,value)}: {rule.enabled?'On':'Off'} · {rule.targets.join('、')||'No targets'} · {originLabels[rule.origin||'unclassified']}{rule.effect?' · '+rule.effect:''}</li>})}</ul></>}
 return <section className="shensha-settings" aria-label="Chart settings"><h2>Chart indicators · 神煞</h2>
 <p>Enable an item, then choose its matching targets. Turning it off retains its targets. {model.computer?'Saved selections sync with this account when synchronization is enabled.':'These selections are saved in this browser only.'} Chart settings are separate from notes backups.</p>
 <fieldset className="shensha-editor" disabled={!model.ready||model.busy}><label>Calculation time zone <input value={model.draft.zone} placeholder="Device time zone (leave blank)" onChange={e=>model.setDraft({...model.draft,zone:e.target.value.trim()})}/></label>
 <p>Use an IANA name such as America/Detroit or Asia/Shanghai. Blank uses this device’s time zone.</p>
 <section className="shensha-controls" id="chart-settings-controls" ref={controlsRef} tabIndex={-1} aria-label="Chart indicators controls"><h3>神煞操作 · Chart indicators controls</h3>
 <div className="shensha-settings-actions" role="group" aria-label="Settings actions"><h4>Settings · 设置</h4><div className="note-actions"><button aria-describedby="chart-save-help" onClick={()=>void save()}>Save</button><button aria-describedby="chart-load-help" onClick={()=>void reload()}>Load</button><button type="button" aria-describedby="chart-reset-help" onClick={resetSelections}>Reset</button></div><dl className="settings-action-help"><div id="chart-save-help"><dt>Save</dt><dd>Apply edited settings to the calendar. Saved settings synchronize when account sync is enabled.</dd></div><div id="chart-load-help"><dt>Load</dt><dd>Discard unsaved edits and restore the last saved settings on this device. This does not import a file or fetch settings from another device.</dd></div><div id="chart-reset-help"><dt>Reset</dt><dd>Clear indicator selections, targets, nature choices and custom names in the editor. Keep pillar inputs and time zone. Click Save to apply.</dd></div></dl></div>
 <div role="group" aria-label="Transfer actions"><h4>Transfer · 传输</h4><ShenshaBackupPanel model={{...model,dirty:model.dirty||Boolean(pendingDefaults)}}/><ShenshaSyncControls model={model}/></div>
 <div role="group" aria-label="Calendar display defaults"><h4>Calendar defaults · 日历默认显示</h4><ShenshaDisplayControls draftDefaults={pendingDefaults} onDefaultsChange={pendingDefaults?setPendingDefaults:undefined}/></div>
 <div className="shensha-reset-all"><button type="button" onClick={resetAll}>Reset all Chart settings</button></div>
 {(model.dirty||pendingDefaults)&&<p>Unsaved Chart settings. Save to apply, or Load to undo.</p>}<p role="status">{model.status}</p>
 </section>
 <FourPillarShensha model={model}/>
 <label>Find Chart indicators <input type="search" value={search} onChange={e=>setSearch(e.target.value)}/></label>
 {(['regular','custom'] as const).map(kind=>{
 const visible=items.filter(([id,name,itemKind])=>(itemKind==='custom'?'custom':'regular')===kind&&(id+' '+name+' '+(model.draft.selections[id].name||'')).toLowerCase().includes(search.toLowerCase())).sort((a,b)=>{const rank=(id:ItemId)=>{const index=reviewedIds.indexOf(id);return index<0?100+items.findIndex(item=>item[0]===id):index};return rank(a[0])-rank(b[0])})
 return visible.length?<fieldset className="shensha-setting-group" key={kind}><legend>{kind==='regular'?'神煞 · Chart indicators':'自定义 · Custom'}</legend>{visible.map(([id,name])=><ShenshaSettingRow key={id} id={id} name={name} kind={kind} model={model}/>)}</fieldset>:null
 })}
 {!items.some(([id,name])=>(id+' '+name+' '+(model.draft.selections[id].name||'')).toLowerCase().includes(search.toLowerCase()))&&<p role="status">No matching Chart indicators.</p>}

 </fieldset>
 {model.conflict&&<section aria-label="Chart indicators sync conflict"><h3>Review Chart settings conflict</h3><p>Another device saved different settings. Export your local settings to keep a separate copy before choosing. This replaces the complete settings version, including retained birth data.</p><details><summary>This device’s saved settings</summary>{describe(model.saved)}</details><details><summary>Computer settings</summary>{model.conflict.settings&&describe(model.conflict.settings)}</details><button disabled={model.dirty} onClick={()=>void model.resolveConflict('local')}>Keep this device’s settings</button><button disabled={model.dirty} onClick={()=>void model.resolveConflict('remote')}>Use computer settings</button></section>}

 <details><summary>Chart indicators calculation conventions</summary><p>Matches use manually selected targets, not birth-chart inference. Year changes at 立春; month changes at the twelve 节. Year/month boundaries use estimated solar-term times evaluated at local noon. Day changes at midnight. Both 子 segments use that civil date’s day stem. Hour results require the same item to match at least two year/month/day pillars. Counts are per item and pillar. 空亡 is a moderating influence, not cancellation. Other matches retain their selected nature colors and strength; no percentage reduction is assigned. This is traditional rule matching, not a prediction.</p></details><p className="settings-back-link"><a href="#chart-settings-controls" onClick={event=>{event.preventDefault();controlsRef.current?.scrollIntoView({block:'start'});controlsRef.current?.focus({preventScroll:true})}}>Back to settings controls</a></p></section>
}
const clock=(minutes:number)=>`${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`
export function ShenshaDay({date,settings,dayOverride=false,hideHeading=false}:{date:Date;settings:ShenshaSettings;onSettings?:()=>void;dayOverride?:boolean;hideHeading?:boolean}){
 const display=useShenshaDisplay(dayOverride?dateKey(date):undefined)
 const visible=(id:ItemId)=>visibleOrigin(settings.selections[id],display)
 const context=contextForDate(date,settings.zone),result=evaluate(context,settings.selections)
 function badges(found:ItemId[],pillar:string,hourMatch=false){found=found.filter(visible);return found.length?<ul className={`shensha-badges `}>{found.map(id=>{const count=result.counts[id]+(hourMatch?1:0),sign=effectFor(id,settings)==='positive'?'+':effectFor(id,settings)==='negative'?'-':'';return <li key={id} className={`effect-${effectFor(id,settings)}  strength-${settings.selections[id].origin||'unclassified'}`} data-shensha={id}>{shenshaName(id,settings)}{count>1&&sign?<span aria-label={`${count} matching pillars`}> {sign.repeat(count)}</span>:null}<div className="encounter-origins">{encounteredTargets(pillar,id,settings).map(({target,origin})=><span key={target} className={`origin-${origin}`} data-origin={origin}>{target}</span>)}</div></li>})}</ul>:null}
 // Display the twelve branch periods once, beginning with the overnight 子 period.
 const hourPeriods=result.hours.filter(slot=>slot.startMinute!==0).map(slot=>slot.startMinute===1380?{...slot,endMinute:60}:slot).sort((a,b)=>(a.startMinute===1380?-1:b.startMinute===1380?1:a.startMinute-b.startMinute))
 const hasHours=hourPeriods.some(slot=>slot.found.some(visible))
 if(!items.some(([id])=>settings.selections[id].enabled))return null
 if(!dayOverride&&!Object.values(result.groups).some(group=>group.some(visible))&&!hasHours)return null
 return <section className="shensha-day" aria-label="Chart indicators day results">{!hideHeading&&<h3>神煞</h3>}{dayOverride&&<ShenshaDisplayControls date={dateKey(date)}/>}
 <div className="shensha-pillar-columns">
 {(['year','month','day','hour'] as const).map(scope=>{
  const pillar=scope==='hour'?'':context[scope].pillar,found=scope==='hour'?[]:result.groups[scope]
  return <section className="shensha-pillar-column" key={scope} data-pillar-scope={scope} data-pillar={pillar}><h4>{scope==='year'?'年':scope==='month'?'月':scope==='day'?'日':'时'}{pillar&&` · ${pillar}`}</h4>
   {scope==='hour'&&hasHours?<div className="shensha-hour-slots">{hourPeriods.filter(slot=>slot.found.some(visible)).map(slot=><div className="shensha-hour-group" key={slot.startMinute} data-start-minute={slot.startMinute}><strong>{clock(slot.startMinute)}–{clock(slot.endMinute)} · {slot.pillar}</strong>{badges(slot.found,slot.pillar,true)}</div>)}</div>:found.some(visible)?badges(found,pillar):<p className="shensha-empty-pillar" aria-label="No visible Chart indicators encounters">—</p>}
  </section>
 })}
 </div>
 </section>
}
