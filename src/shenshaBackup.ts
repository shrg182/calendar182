import {items,validateSettings} from './shensha.ts'
import type {ShenshaSettings} from './shensha.ts'
export const MAX_SHENSHA_BACKUP_BYTES=128*1024
export function createShenshaBackup(settings:ShenshaSettings){return {format:'calendar182-shensha',version:1,exportedAt:new Date().toISOString(),settings:validateSettings(settings)}}
export function parseShenshaBackup(text:string){
 if(new TextEncoder().encode(text).length>25*1024*1024)throw Error('Choose a backup smaller than 25 MB.')
 let raw;try{raw=JSON.parse(text)}catch{throw Error('This file is not valid JSON.')}
 if(raw?.format==='calendar182-portable'){if(raw.version!==1)throw Error('Unsupported portable archive version.');raw=raw.settingsBackup}
 if(raw?.format==='daymark-shensha'){
  if(raw.version!==1||!raw.settings||typeof raw.settings!=='object'||Array.isArray(raw.settings))throw Error('Unsupported Health Calendar settings backup.')
  const { _fourPillars,...selections}=raw.settings
  if(Object.keys(selections).some(id=>!items.some(item=>item[0]===id)))throw Error('This backup contains unknown Chart indicators items.')
  if(new TextEncoder().encode(JSON.stringify(raw)).length>MAX_SHENSHA_BACKUP_BYTES)throw Error('Settings exceed 128 KB.')
  const settings=validateSettings({version:1,zone:'',selections,...(_fourPillars?{birth:_fourPillars.birth,xun:_fourPillars.xun}:{})})
  return {settings,exportedAt:null,source:'Health Calendar' as const}
 }
 if(!raw||raw.format!=='calendar182-shensha'||raw.version!==1||typeof raw.exportedAt!=='string'||!Number.isFinite(Date.parse(raw.exportedAt)))throw Error('Choose a supported Calendar182 Chart settings backup (version 1).')
 if(new TextEncoder().encode(JSON.stringify(raw)).length>MAX_SHENSHA_BACKUP_BYTES)throw Error('Settings exceed 128 KB.')
 const settings=validateSettings(raw.settings)
 if(Object.keys(raw.settings.selections).some(id=>!items.some(item=>item[0]===id)))throw Error('This backup contains unknown Chart indicators items.')
 return {settings,exportedAt:raw.exportedAt as string,source:'Calendar182' as const}
}
