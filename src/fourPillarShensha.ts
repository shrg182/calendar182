import {birthScopes,branches,stems,targetsFor} from './shensha.ts'
import type {BirthPillars,ItemId,ShenshaSettings} from './shensha.ts'
export const xunNames=['甲子','甲戌','甲申','甲午','甲辰','甲寅'] as const
export type PillarScope=typeof birthScopes[number]
export interface PillarMatch {id:ItemId;source:PillarScope|'xun';target:string;scope:PillarScope}
export const reviewedIds:ItemId[]=['tiande','yuede','tianyi','lushen','wenchang','huagai','jiangxing','yima','jinyu','tianyi-medical','yangren','kongwang','taohua','yinyang','tianluodiwang','jiesha','zaisha','shie']
const stemTables:Partial<Record<ItemId,string[]>>={
 tianyi:['丑未','子申','亥酉','亥酉','丑未','子申','寅午','寅午','卯巳','卯巳'],
 lushen:[...'寅卯巳午巳午申酉亥子'],wenchang:[...'巳午申酉申酉亥子寅卯'],
 jinyu:[...'辰巳未申未申戌亥丑寅'],yangren:[...'卯寅午巳午巳酉申子亥'],
}
// Groups correspond to 申子辰, 寅午戌, 巳酉丑, 亥卯未.
const branchTables:Partial<Record<ItemId,string[]>>={huagai:[...'辰戌丑未'],jiangxing:[...'子午酉卯'],yima:[...'寅申亥巳'],taohua:[...'酉卯午子'],jiesha:[...'巳亥寅申'],zaisha:[...'午子卯酉']}
export interface PillarTarget {id:ItemId;source:PillarMatch['source'];target:string}
export function fourPillarMatches(birth:BirthPillars,xun='',collect?:PillarTarget[]):PillarMatch[]{
 const result:PillarMatch[]=[]
 function add(id:ItemId,source:PillarMatch['source'],targets:string,other=false){
  if(collect)for(const target of targets)collect.push({id,source,target})
  for(const target of targets)for(const scope of birthScopes){
   if(other&&scope===source)continue
   const pillar=birth[scope]
   if(pillar&&pillar[stems.includes(target)?0:1]===target)result.push({id,source,target,scope})
  }
 }
 for(const [key,table] of Object.entries(stemTables)){
  const id=key as ItemId
  for(const source of (id==='tianyi'||id==='wenchang'?['year','day']:['day']) as PillarScope[]){
   const index=stems.indexOf(birth[source][0]);if(index>=0)add(id,source,table[index])
  }
 }
 const month=branches.indexOf(birth.month[1])
 if(month>=0){
  add('tiande','month',[...'巳庚丁申壬辛亥甲癸寅丙乙'][month])
  const group=['申子辰','寅午戌','巳酉丑','亥卯未'].findIndex(g=>g.includes(branches[month]))
  add('yuede','month',[...'壬丙庚甲'][group])
  add('tianyi-medical','month',branches[(month+11)%12])
 }
 for(const source of ['year','day'] as const){
  const branch=birth[source][1]
  if(!branch)continue
  const group=['申子辰','寅午戌','巳酉丑','亥卯未'].findIndex(g=>g.includes(branch))
  if(group>=0)for(const [id,table] of Object.entries(branchTables))add(id as ItemId,source,table[group],true)
  const target:Record<string,string>={辰:'巳',巳:'辰',戌:'亥',亥:'戌'}
  if(target[branch])add('tianluodiwang',source,target[branch],true)
 }
 const index=xunNames.findIndex(name=>name===xun)
 if(index>=0)add('kongwang','xun',['戌亥','申酉','午未','辰巳','寅卯','子丑'][index])
 if(targetsFor('shie').includes(birth.day))result.push({id:'shie',source:'day',target:birth.day,scope:'day'})
 if(targetsFor('yinyang').includes(birth.day))result.push({id:'yinyang',source:'day',target:birth.day,scope:'day'})
 return result
}

export function derivePillarTargets(birth:BirthPillars,xun=''):PillarTarget[]{
 const rows:PillarTarget[]=[];fourPillarMatches(birth,xun,rows);return rows
}
// Explicit initialization only. Manual values persist until this is applied and saved.
export function initializeShensha(current:ShenshaSettings):ShenshaSettings{
 const value=structuredClone(current),rows=derivePillarTargets(value.birth,value.xun),hits=fourPillarMatches(value.birth,value.xun)
 for(const id of reviewedIds){
  const matches=new Set(hits.filter(row=>row.id===id).map(row=>row.target))
  const candidates=['yinyang','shie'].includes(id)?[...matches]:[...new Set(rows.filter(row=>row.id===id).map(row=>row.target))]
  const targets=matches.size?candidates.filter(target=>matches.has(target)):candidates
  value.selections[id]={...(current.selections[id].effect?{effect:current.selections[id].effect}:{}),enabled:targets.length>0,targets,...(targets.length?{origin:matches.size?'ming' as const:'yun' as const}:{})}
 }
 return value
}
