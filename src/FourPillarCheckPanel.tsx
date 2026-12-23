import {useState} from 'react'
import {birthScopes,stems,branches,items,validateSettings} from './shensha'
import {fourPillarMatches,derivePillarTargets,initializeShensha,reviewedIds,xunNames} from './fourPillarShensha'
import type {useShensha} from './useShensha'
const labels={year:'年',month:'月',day:'日',hour:'时',xun:'旬'}
export function FourPillarShensha({model}:{model:ReturnType<typeof useShensha>}){
 const birth=model.draft.birth,found=fourPillarMatches(birth,model.draft.xun)
 const [preview,setPreview]=useState<{source:string;value:typeof model.draft}|null>(null),[message,setMessage]=useState('')
 const source=JSON.stringify(model.draft),validPreview=preview?.source===source
 const admin=new URLSearchParams(location.search).get('review')==='1'
 function input(scope:typeof birthScopes[number],index:number,value:string){
  const chars=[birth[scope][0]||' ',birth[scope][1]||' '];chars[index]=value||' '
  model.setDraft({...model.draft,birth:{...birth,[scope]:chars.every(c=>c===' ')?'':chars.join('')}})
 }
 function initialize(){try{const value=initializeShensha(validateSettings(model.draft));setPreview({source,value});setMessage('Preview only. Review the changes, then apply and save.')}catch(error){setPreview(null);setMessage(error instanceof Error?error.message:'Check the entered pillars.')}}
 function apply(){if(!validPreview||!preview)return;model.setDraft(preview.value);setPreview(null);setMessage('Initialization applied to the editor. Save Chart indicators selections to keep it.')}
 function resetInputs(){
  if(!window.confirm('Clear all four pillar inputs and 旬 in the editor? Chart indicators selections, custom names and time zone will be kept. Changes take effect only after Save.'))return
  model.setDraft({...model.draft,birth:{year:'',month:'',day:'',hour:''},xun:''});setPreview(null);setMessage('Reset inputs affects the editor only. Save to keep edits, or Load saved selections to restore the saved version.')
 }
 const incomplete=birthScopes.some(scope=>!birth[scope]||birth[scope].includes(' '))
 return <fieldset className="four-pillar-inputs"><legend>四柱神煞 · Four-pillar check</legend>
 <p>Enter the supplied pillars and select 旬 independently. Missing pillars contribute no matches. Initialization is optional; manual selections stay editable.</p>
 {birthScopes.map(scope=><div className="pillar-input-row" key={scope}><strong>{labels[scope]}柱</strong> {([stems,branches] as const).map((options,index)=><label key={index}>{index===0?'天干':'地支'}<select aria-label={`${labels[scope]}柱${index===0?'天干':'地支'}`} value={birth[scope][index]?.trim()||''} onChange={e=>input(scope,index,e.target.value)}><option value=""></option>{options.map(value=><option key={value}>{value}</option>)}</select></label>)}</div>)}
 <label>空亡用旬<select aria-label="空亡用旬" value={model.draft.xun||''} onChange={e=>model.setDraft({...model.draft,xun:e.target.value})}><option value=""></option>{xunNames.map(name=><option value={name} key={name}>{name}旬</option>)}</select></label>
 {incomplete&&<p>Only supplied pillars participate. Unknown pillars are not inferred.</p>}
 {!model.draft.xun&&<p>未输入旬，暂不判断空亡。</p>}
 {new URLSearchParams(location.search).get('testProfile')==='01'&&!model.computer&&<button type="button" onClick={()=>{model.setDraft({...model.draft,birth:{year:'癸未',month:'壬戌',day:'丁酉',hour:''},xun:'甲戌'});setMessage('Fictional example loaded into editor only. Preview initialization, apply, then save.')}}>Load fictional test pillars</button>}
 <button type="button" onClick={initialize}>Initialize from pillars · Preview</button>
 <button type="button" onClick={resetInputs}>Reset inputs</button>
 {preview&&<section aria-label="Initialization preview"><h3>Initialization preview</h3><p>Named items will be replaced. Custom items and the calculation time zone are retained.</p>{!validPreview&&<p role="alert">Inputs or settings changed. Generate a new preview before applying.</p>}<ul>{reviewedIds.map(id=>{const rule=preview.value.selections[id];return <li key={id}>{items.find(item=>item[0]===id)![1]}: {rule.enabled?`${rule.origin==='ming'?'命':'运'} · ${rule.targets.join('、')}`:'Off'}</li>})}</ul><button type="button" disabled={!validPreview} onClick={apply}>Apply initialization to editor</button><button type="button" onClick={()=>setPreview(null)}>Cancel initialization</button></section>}
 <p role="status">{message}</p>
 {admin&&<details className="shensha-admin-review"><summary>Admin review · 管理员核对</summary><details><summary>Original-chart matches · 原局命中</summary><ul>{reviewedIds.map(id=>{const rows=found.filter(row=>row.id===id);return <li key={id}><strong>{items.find(item=>item[0]===id)![1]}</strong>：{rows.length?<ul>{rows.map((row,index)=><li key={index}>{labels[row.source]}起查 → {row.target} → {labels[row.scope]}柱 {birth[row.scope]}</li>)}</ul>:'已输入信息中未见命中'}</li>})}</ul></details><details><summary>神煞起点与目标 · Review</summary><ul>{derivePillarTargets(birth,model.draft.xun).map((row,index)=><li key={index}>{items.find(item=>item[0]===row.id)![1]} · {labels[row.source]} {row.source==='xun'?model.draft.xun:birth[row.source]} → {row.target}</li>)}</ul></details></details>}
 </fieldset>
}
