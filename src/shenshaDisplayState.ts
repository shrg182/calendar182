import {createContext,useContext} from 'react'
import type {Selections} from './shensha'
type Choices={ming:boolean;yun:boolean}
export type Display={defaults:Choices;days:Record<string,Partial<Choices>>}
const initial:Display={defaults:{ming:true,yun:true},days:{}}
export function read(key:string):Display{try{const raw=JSON.parse(localStorage.getItem(key)||'null'),value:Display={defaults:{...initial.defaults},days:{}};for(const origin of ['ming','yun'] as const)if(typeof raw?.defaults?.[origin]==='boolean')value.defaults[origin]=raw.defaults[origin];for(const [date,entry] of Object.entries(raw?.days||{})){if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!entry||typeof entry!=='object')continue;const choices=entry as Partial<Choices>;value.days[date]={};for(const origin of ['ming','yun'] as const)if(typeof choices[origin]==='boolean')value.days[date][origin]=choices[origin]}return value}catch{return initial}}
export const Context=createContext<{value:Display;set:(value:Display)=>void}>({value:initial,set:()=>{}})
export function useShenshaDisplay(date?:string){const {value}=useContext(Context);return date?{...value.defaults,...value.days[date]}:value.defaults}
export function visibleOrigin(rule:Selections[keyof Selections],choices:Choices){return rule.origin!=='ming'&&rule.origin!=='yun'||choices[rule.origin]}
