import {useMemo} from 'react'
import {contextForDate,evaluate,items,effectFor} from './shensha'
import type {ShenshaSettings} from './shensha'

export function ShenshaPreview({date,settings,month=false}:{date:Date;settings:ShenshaSettings;month?:boolean}){
 const found=useMemo(()=>{
  const result=evaluate(contextForDate(date,settings.zone),settings.selections)
  return items.filter(([id])=>result.counts[id]>0)
 },[date,settings])
 const limit=month?3:2
 if(!found.length)return null
 return <span className={`week-matches ${month?'month-matches':''}`} lang="zh-CN">
  {found.slice(0,limit).map(([id,name],index)=><span key={id} className={`summary-badge effect-${effectFor(id,settings)} strength-${settings.selections[id].origin||'unclassified'} ${month&&index===2?'month-third-match':''}`}>{name}</span>)}
  {month?<>
   {found.length>3&&<span className="month-more-desktop">+{found.length-3} more</span>}
   {found.length>2&&<span className="month-more-mobile">+{found.length-2}</span>}
  </>:found.length>2&&<small>+{found.length-2} more</small>}
 </span>
}
