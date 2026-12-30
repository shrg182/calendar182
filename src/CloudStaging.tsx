import {PasswordLogin} from './PasswordLogin'
import {InvitationAdmin} from './InvitationAdmin'
import {useCallback,useEffect,useRef,useState} from 'react'
import App from './App'
import {cloudServiceUrl,createCloudClient,githubSignIn} from './cloudClient'
import type {CloudClient,CloudSession} from './cloudClient'
import {ComputerApiError,syncComputer} from './computerSync'
import {ComputerStorageContext} from './computerStorageContext'
import {configureCloudStorage,notifySessionChanged,readComputerSyncEnabled,subscribeNoteChanges,writeComputerSyncEnabled} from './notes'
import {withComputerLock} from './computerLock'
const trialBuild=import.meta.env.VITE_ENTRY_TRIAL==='1'
const localPasswordPreview=import.meta.env.MODE==='password-preview'
const deviceCalendarUrl=import.meta.env.BASE_URL.endsWith('/cloud/')?'../':'./'

export function CloudStaging(){
 const [setup]=useState(()=>{try{
  const base=cloudServiceUrl(import.meta.env.VITE_SQLITE_CLOUD_API||'',import.meta.env.DEV||['cloud-test','password-preview'].includes(import.meta.env.MODE))
  const client=createCloudClient(base,sessionStorage);client.install();return {base,client,error:''}
 }catch{return {base:'',client:null,error:'Cloud sign-in is not configured in this development build.'}}})
 const [session,setSession]=useState<CloudSession|null>(null),[checking,setChecking]=useState(Boolean(setup.client)),[busy,setBusy]=useState(false),[status,setStatus]=useState('Checking cloud session…')
 const [verified,setVerified]=useState(false),[passwordEnabled,setPasswordEnabled]=useState(false)
 useEffect(()=>{let active=true;void setup.client?.options().then(value=>{if(active)setPasswordEnabled(value)});return()=>{active=false}},[setup])
 const activate=useCallback((next:CloudSession,confirmed:boolean)=>{configureCloudStorage(next.account,setup.base);setSession(next);setVerified(confirmed)},[setup.base])
 useEffect(()=>{
  let active=true
  if(!setup.client)return
  setup.client.session().then(next=>{if(active)activate(next,true)}).catch(()=>{
   const remembered=setup.client!.remembered()
   if(active&&remembered)activate(remembered,false)
   else if(active)setStatus(trialBuild?'Sign in to open your trial workspace.':'Sign in to open your separate cloud workspace.')
  }).finally(()=>{if(active)setChecking(false)})
  return()=>{active=false}
 },[setup,activate])
 async function signIn(){
  if(!setup.client||busy)return
  setBusy(true)
  try{activate(await githubSignIn(setup.base,setup.client),true)}catch(error){setStatus(error instanceof Error?error.message:'Sign-in failed.')}
  finally{setBusy(false)}
 }
 if(session&&setup.client)return <CloudWorkspace session={session} client={setup.client} base={setup.base} initiallyVerified={verified} passwordEnabled={passwordEnabled} onSession={next=>activate(next,true)}/>
 return <main className="app"><section className={`panel ${trialBuild?'trial-sign-in':''}`}><h1>{trialBuild?'Calendar182 Trial · 测试版':'Calendar182 cloud preview'}</h1>{localPasswordPreview&&<aside className="test-profile-banner"><strong>Local invitation-login preview · Fictional data only</strong><p>Use a test-only password. This is separate from the live calendar.</p><a href="/local-test-owner">Open local owner test workspace</a></aside>}<p>{trialBuild?'Test accounts, notes, and chart settings in a separate workspace.':'Sign in to synchronize notes and saved Chart settings through SQLite Cloud.'}</p>{passwordEnabled&&setup.client&&<PasswordLogin client={setup.client} onSession={next=>activate(next,true)}/>}<p>This preview uses a separate workspace. Your existing device and Mac notes are retained; no notes are transferred automatically.</p>{!localPasswordPreview&&<button disabled={checking||busy||!setup.client} onClick={()=>void signIn()}>{busy?'Waiting for GitHub…':'Sign in with GitHub'}</button>}<p role="status">{setup.error||status}</p><p><a href={deviceCalendarUrl}>Open this device’s calendar</a></p></section></main>
}
function CloudWorkspace({session,client,base,initiallyVerified,passwordEnabled,onSession}:{session:CloudSession;client:CloudClient;base:string;initiallyVerified:boolean;passwordEnabled:boolean;onSession:(session:CloudSession)=>void}){
 const [verified,setVerified]=useState(initiallyVerified),[enabled,setEnabled]=useState<boolean|null>(null),[busy,setBusy]=useState(false),[authBusy,setAuthBusy]=useState(false)
 const [error,setError]=useState<string|null>(null),[status,setStatus]=useState(initiallyVerified?'Cloud workspace opened.':'Local cloud copies opened. Sign in again to synchronize.'),[wake,setWake]=useState(0)
 const localOwner=localPasswordPreview&&session.account==='github-900000001'&&['http://127.0.0.1:8781','http://127.0.0.1:8782'].includes(base)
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
  try{if(localOwner)onSession(await client.reconnectLocalOwner(session));else await githubSignIn(base,client,session);setVerified(true);setError(null);setWake(n=>n+1);notifySessionChanged()}catch(e){setError(e instanceof Error?e.message:'Sign-in failed.')}finally{setAuthBusy(false)}
 }
 async function switchAccount(){
  if(running.current||changing.current||authBusy)return
  if(!window.confirm('Switch accounts? Save or copy any unsaved edits first. Unsaved edits will be lost when this page reloads. Saved notes, Chart settings and pending synchronization stay with the current account.'))return
  setAuthBusy(true)
  try{await client.leaveAccount();window.location.reload()}catch{setError('Could not leave this account. Retry switching accounts.');setAuthBusy(false)}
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
    if(result&&active){setStatus(result.settingsConflict?'Notes synced. Review Chart settings conflict in Settings.':result.pending||result.more?'Saved changes pending; sync will continue.':'Saved notes and Chart settings synced. Unsaved drafts stay here.');setError(null);delay=result.pending||result.more?250:15000}
   }catch(e){if(active){setError(e instanceof Error?e.message:'Cloud unavailable. Local changes retained.');if(e instanceof ComputerApiError&&e.status===401){setVerified(false);retry=false}}delay=Math.min(delay*2,60000)}
   finally{running.current=false;if(active){setBusy(false);if(retry)timer=setTimeout(tick,delay)}}
  }
  void tick()
  const kick=()=>{if(!document.hidden){clearTimeout(timer);if(!running.current)void tick()}}
  window.addEventListener('online',kick);window.addEventListener('focus',kick);window.addEventListener('calendar-note-saved',kick);document.addEventListener('visibilitychange',kick)
  return()=>{active=false;clearTimeout(timer);window.removeEventListener('online',kick);window.removeEventListener('focus',kick);window.removeEventListener('calendar-note-saved',kick);document.removeEventListener('visibilitychange',kick)}
 },[verified,enabled,session,client,wake])
 return <ComputerStorageContext.Provider value={{provider:'sqlitecloud',account:session.account,accountLabel:session.login,signOut:(all)=>void logout(all),enabled:enabled===true,busy:busy||authBusy||enabled===null,syncing:busy,canSync:verified&&!busy&&!authBusy&&enabled===true,syncError:error,syncNow:()=>setWake(n=>n+1),select}}>
  {localPasswordPreview&&<aside className="test-profile-banner"><strong>Local development · Fictional accounts only</strong><p>Data is stored in a separate local test database. No live SQLite Cloud or personal calendar data is used.</p></aside>}
  <aside className="computer-sync" aria-label="Cloud synchronization"><strong>{trialBuild?'Calendar182 Trial':'SQLite Cloud preview'} · {session.login}</strong><p>{trialBuild?'Your trial notes and chart settings synchronize while this page is open.':'Cloud notes are separate from your existing Mac and local-only notes. Saved changes synchronize while this page is open.'}</p><button disabled={busy||authBusy||enabled!==true||!verified} onClick={()=>setWake(n=>n+1)}>Sync now</button><button disabled={busy||authBusy||enabled===null} onClick={()=>void switchAccount()}>Switch account</button>{!verified&&(session.account.startsWith('c182-')?<PasswordLogin client={client} expected={session} onSession={next=>{onSession(next);setVerified(true);setError(null);setWake(n=>n+1);notifySessionChanged()}}/>:<button disabled={authBusy} onClick={()=>void reconnect()}>{localOwner?'Reconnect local owner':'Sign in again with GitHub'}</button>)}<p role="status">{status}</p><p><a href={deviceCalendarUrl}>Open this device’s calendar</a></p>{error&&<p role="alert">{error}</p>}</aside>
  {passwordEnabled&&verified&&session.account.startsWith('github-')&&<InvitationAdmin client={client}/>}
  <App/>
 </ComputerStorageContext.Provider>
}
