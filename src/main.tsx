import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {ComputerStaging} from './ComputerStaging.tsx'
import {OfflineStatus} from './OfflineStatus.tsx'
import {CloudStaging} from './CloudStaging.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {import.meta.env.VITE_SQLITE_CLOUD==='1'?<><OfflineStatus/><CloudStaging/></>:import.meta.env.VITE_COMPUTER_SYNC==='1'?<><OfflineStatus/><ComputerStaging/></>:<App />}
  </StrictMode>,
)
