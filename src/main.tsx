import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {ComputerStaging} from './ComputerStaging.tsx'
import {OfflineStatus} from './OfflineStatus.tsx'
import {CloudStaging} from './CloudStaging.tsx'

import {configureLocalTestStorage} from './notes'
// A hosted trial always uses entry storage, including after offline reopening.
if(import.meta.env.VITE_ENTRY_TRIAL==='1'){document.title='Calendar182 Trial · 测试版';const url=new URL(location.href);url.searchParams.set('entryTrial','1');history.replaceState(null,'',url.pathname+url.search+url.hash)}
const localTest=import.meta.env.VITE_SQLITE_CLOUD!=='1'&&import.meta.env.VITE_COMPUTER_SYNC!=='1'&&new URLSearchParams(location.search).get('testProfile')==='01'
if(localTest)configureLocalTestStorage()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {import.meta.env.VITE_SQLITE_CLOUD==='1'?<><OfflineStatus/><CloudStaging/></>:import.meta.env.VITE_COMPUTER_SYNC==='1'?<><OfflineStatus/><ComputerStaging/></>:<App />}
  </StrictMode>,
)
