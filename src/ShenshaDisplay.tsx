import {useContext,useState} from 'react'
import type {ReactNode} from 'react'
import {storageScope} from './notes'
import {Context,read} from './shenshaDisplayState'
import type {Display} from './shenshaDisplayState'
export function ShenshaDisplayProvider({children}:{children:ReactNode}){
 const key=`calendar182.shensha.display.v1:${storageScope()}`,[value,setValue]=useState(()=>read(key))
 function set(next:Display){setValue(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{/* In-memory display remains available. */}}
 return <Context.Provider value={{value,set}}>{children}</Context.Provider>
}
export function ShenshaDisplayControls({date,draftDefaults,onDefaultsChange}:{date?:string;draftDefaults?:Display['defaults'];onDefaultsChange?:(choices:Display['defaults'])=>void}){
 const {value,set}=useContext(Context),choices=date?{...value.defaults,...value.days[date]}:draftDefaults||value.defaults
 return <div className="shensha-display-controls" role="group" aria-label={date?'This day only':'Calendar defaults'}><span>{date?`This day only · ${date}`:'Calendar defaults · 日历默认显示'}</span>{(['ming','yun'] as const).map(origin=><button type="button" key={origin} aria-pressed={choices[origin]} onClick={()=>{if(!date&&onDefaultsChange){onDefaultsChange({...choices,[origin]:!choices[origin]});return}set(date?{...value,days:{...value.days,[date]:{...value.days[date],[origin]:!choices[origin]}}}:{...value,defaults:{...value.defaults,[origin]:!choices[origin]}})}}>{origin==='ming'?'命':'运'} {choices[origin]?'On':'Off'}</button>)}{date&&<button type="button" disabled={!Object.keys(value.days[date]||{}).length} onClick={()=>{const days={...value.days};delete days[date];set({...value,days})}}>Use Settings defaults</button>}<small>{date?'Applies to this date only.':'Controls display and checkbox availability; saved selections are retained.'}</small></div>
}
