import {createContext} from 'react'

export interface ComputerStorageControl {
  provider?:'sqlitecloud'
  account:string
  accountLabel?:string
  signOut?:(all:boolean)=>void
  enabled:boolean
  busy:boolean
  syncing:boolean
  canSync:boolean
  syncError:string|null
  syncNow:()=>void
  select:(enabled:boolean)=>Promise<void>
}
export const ComputerStorageContext=createContext<ComputerStorageControl|null>(null)
