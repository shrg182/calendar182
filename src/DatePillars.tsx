import {useMemo} from 'react'
import {contextForDate} from './shensha'
export function DatePillarLine({date,zone}:{date:Date;zone:string}){
 const context=useMemo(()=>contextForDate(date,zone),[date,zone])
 const description=`年柱 ${context.year.pillar} · 月柱 ${context.month.pillar} · 日柱 ${context.day.pillar}`
 return <span className="date-pillar-line" lang="zh-CN" aria-label={description} title={description}>{(['year','month','day'] as const).map(scope=><span key={scope} data-calendar-pillar={scope}>{context[scope].pillar}</span>)}</span>
}
export function DatePillars({date,zone}:{date:Date;zone:string}){
 const context=useMemo(()=>contextForDate(date,zone),[date,zone])
 return <section className="date-pillars" aria-label="Calendar date pillars"><div>{(['year','month','day'] as const).map(scope=><span key={scope} data-date-pillar={scope}><strong lang="zh-CN">{context[scope].pillar}</strong></span>)}</div></section>
}
