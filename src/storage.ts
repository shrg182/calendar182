import {readNotes,saveNote,saveNotes,exportBackup,importNotes,readNoteHistory,subscribeNoteChanges} from './notes.ts'

/** Local persistence remains independent of optional cloud sync/backup providers. */
export interface NoteStore {
  readNotes: typeof readNotes
  saveNote: typeof saveNote
  saveNotes: typeof saveNotes
  exportBackup: typeof exportBackup
  importNotes: typeof importNotes
  readNoteHistory: typeof readNoteHistory
  subscribe: typeof subscribeNoteChanges
}

export const noteStore: NoteStore = {readNotes,saveNote,saveNotes,exportBackup,importNotes,readNoteHistory,subscribe:subscribeNoteChanges}

export interface StorageOption {
  id: string
  name: string
  purpose: string
  available: boolean
  status: string
}

// Availability describes the Calendar app, not the separate sync experiment.
export const storageOptions: readonly StorageOption[] = [
  {id:'local',name:'This device',purpose:'Save notes in this browser without a cloud account.',available:true,status:'Active'},
  {id:'computer',name:'Your computer',purpose:'Synchronize through your own computer.',available:false,status:'Prototype only — not connected to Calendar'},
  {id:'onedrive',name:'OneDrive',purpose:'Use your Microsoft cloud storage account.',available:false,status:'Integration not available yet'},
  {id:'google-drive',name:'Google Drive',purpose:'Use your Google cloud storage account.',available:false,status:'Integration not available yet'},
  {id:'dropbox',name:'Dropbox',purpose:'Use your Dropbox cloud storage account.',available:false,status:'Integration not available yet'},
  {id:'baidu-netdisk',name:'Baidu Netdisk · 百度网盘',purpose:'Use your Baidu Netdisk account.',available:false,status:'Integration not available yet'},
  {id:'quark-drive',name:'Quark Drive · 夸克网盘',purpose:'Use your Quark Drive account.',available:false,status:'Integration not available yet'},
  {id:'aliyun-drive',name:'Aliyun Drive · 阿里云盘',purpose:'Use your Aliyun Drive account.',available:false,status:'Integration not available yet'},
  {id:'china-mobile-drive',name:'China Mobile Cloud Drive · 中国移动云盘',purpose:'Use your China Mobile Cloud Drive account.',available:false,status:'Integration not available yet'},
  {id:'nutstore',name:'Nutstore · 坚果云',purpose:'Use your Nutstore account through WebDAV.',available:false,status:'Integration not available yet'},
  {id:'webdav',name:'Other WebDAV server',purpose:'Use a compatible WebDAV service, including Nextcloud.',available:false,status:'Integration not available yet'},
]

export function getAvailableStorageOption(id:string):StorageOption {
  const option=storageOptions.find(option=>option.id===id)
  if(!option?.available)throw new Error('This storage option is not available. Your current storage has not changed.')
  return option
}
