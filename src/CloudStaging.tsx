import {useCallback,useEffect,useRef,useState} from 'react'
import App from './App'
import {cloudServiceUrl,createCloudClient,githubSignIn} from './cloudClient'
import type {CloudClient,CloudSession} from './cloudClient'
import {ComputerApiError,syncComputer} from './computerSync'
import {ComputerStorageContext} from './computerStorageContext'
import {configureCloudStorage,notifySessionChanged,readComputerSyncEnabled,subscribeNoteChanges,writeComputerSyncEnabled} from './notes'
import {withComputerLock} from './computerLock'
const deviceCalendarUrl=import.meta.env.BASE_URL.endsWith('/cloud/')?'../':'./'

export function CloudStaging(){
 const [setup]=useState(()=>{try{
  const base=cloudServiceUrl(import.meta.env.VITE_SQLITE_CLOUD_API||'',import.meta.env.DEV||import.meta.env.MODE==='cloud-test')
  const client=createCloudClient(base,sessionStorage);client.install();return {base,client,error:''}
 }catch{return {base:'',client:null,error:'Cloud sign-in is not configured in this development build.'}}})
 const [session,setSession]=useState<CloudSession|null>(null),[checking,setChecking]=useState(Boolean(setup.client)),[busy,setBusy]=useState(false),[status,setStatus]=useState('Checking cloud session…')
 const [verified,setVerified]=useState(false)
 const activate=useCallback((next:CloudSession,confirmed:boolean)=>{configureCloudStorage(next.account,setup.base);setSession(next);setVerified(confirmed)},[setup.base])
 useEffect(()=>{
  let active=true
  if(!setup.client)return
  setup.client.session().then(next=>{if(active)activate(next,true)}).catch(()=>{
   const remembered=setup.client!.remembered()
   if(active&&remembered)activate(remembered,false)
   else if(active)setStatus('Sign in with GitHub to open your separate cloud workspace.')
  }).finally(()=>{if(active)setChecking(false)})
  return()=>{active=false}
 },[setup,activate])
 async function signIn(){
  if(!setup.client||busy)return
  setBusy(true)
  try{activate(await githubSignIn(setup.base,setup.client),true)}catch(error){setStatus(error instanceof Error?error.message:'Sign-in failed.')}
  finally{setBusy(false)}
 }
 if(session&&setup.client)return <CloudWorkspace session={session} client={setup.client} base={setup.base} initiallyVerified={verified}/>
 return <main className="app"><section className="panel"><h1>Calendar182 cloud preview</h1><p>Sign in with GitHub to synchronize notes and saved Shensha settings through SQLite Cloud.</p><p>This preview uses a separate workspace. Your existing device and Mac notes are retained; no notes are transferred automatically.</p><button disabled={checking||busy||!setup.client} onClick={()=>void signIn()}>{busy?'Waiting for GitHub…':'Sign in with GitHub'}</button><p role="status">{setup.error||status}</p><p><a href={deviceCalendarUrl}>Open this device’s calendar</a></p></section></main>
}
function CloudWorkspace({session,client,base,initiallyVerified}:{session:CloudSession;client:CloudClient;base:string;initiallyVerified:boolean}){
 const [verified,setVerified]=useState(initiallyVerified),[enabled,setEnabled]=useState<boolean|null>(null),[busy,setBusy]=useState(false),[authBusy,setAuthBusy]=useState(false)
 const [error,setError]=useState<string|null>(null),[status,setStatus]=useState(initiallyVerified?'Cloud workspace opened.':'Local cloud copies opened. Sign in again to synchronize.'),[wake,setWake]=useState(0)
 const running=useRef(false),changing=useRef(false)
 useEffect(()=>{let active=true;void readComputerSyncEnabled().then(next=>{if(active)setEnabled(next)}).catch(()=>{if(active)setError('Could not load sync selection. Local data is retained.')});return()=>{active=false}},[])
 async function select(next:boolean){
  if(running.current||changing.current||enabled===null)return
  changing.current=true;setBusy(true)
  try{await withComputerLock(()=>writeComputerSyncEnabled(next));setEnabled(next);setStatus(next?'Cloud sync enabled. Saved pending edits will upload.':'Cloud sync paused. Saved notes and pending edits remain on this device.');setWake(n=>n+1)}catch{setError('Could not change sync selection.')}finally{changing.current=false;setBusy(false)}
 }
 async function reconnect(){
  if(authBusy||running.current)return
  setAuthBusy(true)
  try{await githubSignIn(base,client,session);setVerified(true);setError(null);setWake(n=>n+1);notifySessionChanged()}catch(e){setError(e instanceof Error?e.message:'Sign-in failed.')}finally{setAuthBusy(false)}
 }
 async function logout(all:boolean){
  if(running.current||authBusy)return
  if(!window.confirm('Save or copy all unsaved drafts before signing out. Saved notes and pending edits stay in this browser. Continue signing out?'))return
  setAuthBusy(true)
  try{await client.logout(all);window.location.reload()}catch{setError('Sign-out could not be confirmed. Retry when connected.');setAuthBusy(false)}
 }
 useEffect(()=>{
  let active=true
  const unsubscribe=subscribeNoteChanges(kind=>{if(kind==='mode'||kind==='refresh')void readComputerSyncEnabled().then(next=>{if(active)setEnabled(next)})})
  return()=>{active=false;unsubscribe()}
 },[])
 useEffect(()=>{
  if(!verified||enabled!==true)return
  let active=true,timer:ReturnType<typeof setTimeout>,delay=15000,retry=true
  async function tick(){
   if(!active)return
   if(running.current||document.hidden){timer=setTimeout(tick,2000);return}
   running.current=true;setBusy(true)
   try{
    const result=await withComputerLock(async()=>{
     if(!active||!await readComputerSyncEnabled())return null
     return syncComputer(session)
    })
    if(result&&active){setStatus(result.settingsConflict?'Notes synced. Review Shensha settings conflict in Settings.':result.pending||result.more?'Saved changes pending; sync will continue.':'Saved notes and Shensha settings synced. Unsaved drafts stay here.');setError(null);delay=result.pending||result.more?250:15000}
   }catch(e){if(active){setError(e instanceof Error?e.message:'Cloud unavailable. Local changes retained.');if(e instanceof ComputerApiError&&e.status===401){setVerified(false);retry=false}}delay=Math.min(delay*2,60000)}
   finally{running.current=false;if(active){setBusy(false);if(retry)timer=setTimeout(tick,delay)}}
  }
  void tick()
  const kick=()=>{if(!document.hidden){clearTimeout(timer);if(!running.current)void tick()}}
  window.addEventListener('online',kick);window.addEventListener('focus',kick);window.addEventListener('calendar-note-saved',kick);document.addEventListener('visibilitychange',kick)
  return()=>{active=false;clearTimeout(timer);window.removeEventListener('online',kick);window.removeEventListener('focus',kick);window.removeEventListener('calendar-note-saved',kick);document.removeEventListener('visibilitychange',kick)}
 },[verified,enabled,session,client,wake])
 return <ComputerStorageContext.Provider value={{provider:'sqlitecloud',account:session.account,accountLabel:session.login,signOut:(all)=>void logout(all),enabled:enabled===true,busy:busy||authBusy||enabled===null,syncing:busy,canSync:verified&&!busy&&!authBusy&&enabled===true,syncError:error,syncNow:()=>setWake(n=>n+1),select}}>
  <aside className="computer-sync" aria-label="Cloud synchronization"><strong>SQLite Cloud preview · {session.login}</strong><p>Cloud notes are separate from your existing Mac and local-only notes. Saved changes synchronize while this page is open.</p><button disabled={busy||authBusy||enabled!==true||!verified} onClick={()=>setWake(n=>n+1)}>Sync now</button>{!verified&&<button disabled={authBusy} onClick={()=>void reconnect()}>Sign in again with GitHub</button>}<p role="status">{status}</p><p><a href={deviceCalendarUrl}>Open this device’s calendar</a></p>{error&&<p role="alert">{error}</p>}</aside>
  <App/>
 </ComputerStorageContext.Provider>
}
