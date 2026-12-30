import {ComputerApiError,parseSession,setSyncTransport,verifyReconnectedSession} from './computerSync.ts'
import type {ComputerSession} from './computerSync.ts'

export interface CloudSession extends ComputerSession {login:string;expiresAt:string}
export function cloudServiceUrl(raw:string,allowLocal=false){
 const url=new URL(raw)
 if((url.protocol!=='https:'&&!(allowLocal&&url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)))||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('Use the configured HTTPS cloud service address.')
 return url.origin
}
export function parseCloudSession(value:unknown):CloudSession{
 const session=parseSession(value),data=value as CloudSession
 if(!/^(github-[1-9][0-9]{0,19}|c182-[a-f0-9]{64})$/.test(session.account)||typeof data.login!=='string'||!/^[A-Za-z0-9_-]{1,39}$/.test(data.login)||typeof data.expiresAt!=='string'||!Number.isFinite(Date.parse(data.expiresAt)))throw Error('Invalid cloud session.')
 return {...session,login:data.login,expiresAt:data.expiresAt}
}
const tokenPattern=/^[a-f0-9]{64}$/
export function createCloudClient(base:string,storage:Storage,fetcher:typeof fetch=fetch){
 const key=`calendar182.cloud-session.v1:${base}`
 const rememberedKey=`calendar182.cloud-identity.v1:${base}`
 let token=storage.getItem(key)||''
 if(!tokenPattern.test(token))token=''
 async function request(path:string,body?:unknown,account?:string,bearer=token):Promise<unknown>{
  const response=await fetcher(`${base}${path}`,{method:body===undefined?'GET':'POST',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(20000),headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(bearer?{'Authorization':`Bearer ${bearer}`} : {}),...(account?{'X-Calendar-Account':account}:{})},body:body===undefined?undefined:JSON.stringify(body)})
  if(!response.ok){
   // Do not echo unexpected upstream content or authentication payloads.
   throw new ComputerApiError(response.status,(path==='/api/invitations'&&response.status===404)?'No active account with that username exists in this workspace. Check the username or register it here using an invitation code.':(path==='/auth/password'&&response.status===401)?'Incorrect username or password.':(path==='/auth/register'&&response.status===409)?'Username or invitation unavailable.':(['/auth/register','/auth/recover'].includes(path)&&response.status===403)?'The code is invalid, expired or already used.':response.status===400?'Check the username, password length and code.':response.status===401?'Sign in with the same account to resume. Local changes and drafts are retained.':response.status===409?'Account or service changed. Export a backup before investigating; local changes are retained.':response.status===429?'Too many sign-in attempts. Wait one minute and retry.':`Cloud sync unavailable (${response.status}). Local changes are retained.`)
  }
  return response.json()
 }
 const api=(path:string,body?:unknown,account?:string)=>request(`/api/${path}`,body,account)
 function remember(value:CloudSession){storage.setItem(rememberedKey,JSON.stringify(value))}
 function remembered(){try{return parseCloudSession(JSON.parse(storage.getItem(rememberedKey)||'null'))}catch{return null}}
 async function accept(code:string,verifier:string,expected?:ComputerSession){
  const result=await request('/auth/exchange',{code,verifier},undefined,'') as CloudSession&{token:string}
  return establish(result,expected)
 }
 async function establish(result:CloudSession&{token:string},expected?:ComputerSession){
  const session=parseCloudSession(result)
  if(!tokenPattern.test(result.token))throw Error('Invalid cloud sign-in response.')
  if(expected){try{verifyReconnectedSession(session,expected)}catch(error){await request('/auth/logout',{},undefined,result.token).catch(()=>{});throw error}}
  // Only opaque, expiring Calendar session tokens enter tab storage. Never keys.
  storage.setItem(key,result.token);token=result.token;remember(session)
  return session
 }
 async function logout(all=false){
  await request(all?'/auth/logout-all':'/auth/logout',{})
  token='';storage.removeItem(key);storage.removeItem(rememberedKey)
 }
 // Account storage is selected once per page load. Leave only the tab's identity;
 // reload before selecting another account, retaining account-scoped databases.
 async function leaveAccount(){
  try{await request('/auth/logout',{})}catch{/* Expired/offline sessions must still allow leaving this tab. */}
  token='';storage.removeItem(key);storage.removeItem(rememberedKey)
 }
 return {api,remember,remembered,accept,logout,leaveAccount,
  options:async()=>{try{const value=await request('/auth/options',undefined,undefined,'') as {passwordLogin?:boolean};return value.passwordLogin===true}catch{return false}},
  register:(invitation:string,username:string,password:string)=>request('/auth/register',{invitation,username,password},undefined,''),
  recover:(recovery:string,password:string)=>request('/auth/recover',{recovery,password},undefined,''),
  reconnectLocalOwner:async(expected:ComputerSession)=>{
   const service=new URL(base)
   if(service.protocol!=='http:'||service.hostname!=='127.0.0.1'||!['8781','8782'].includes(service.port)||expected.account!=='github-900000001')throw Error('Local owner reconnect is available only in the local test workspace.')
   const response=await fetcher(`${base}/local-owner-session`,{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(20000)})
   if(!response.ok)throw Error('Could not reconnect the local owner. Local changes and drafts are retained.')
   const result=await response.json() as {token:string}
   if(!tokenPattern.test(result.token))throw Error('Invalid local owner response.')
   const session=parseCloudSession(await request('/api/session',undefined,expected.account,result.token))
   return establish({...session,token:result.token},expected)
  },
  passwordSignIn:async(username:string,password:string,expected?:ComputerSession)=>{const result=await request('/auth/password',{username,password},undefined,'') as CloudSession&{token:string};return establish(result,expected)},
session:async()=>{const value=parseCloudSession(await api('session'));remember(value);return value},install:()=>setSyncTransport(api)}
}
export type CloudClient=ReturnType<typeof createCloudClient>
export async function githubSignIn(base:string,client:CloudClient,expected?:ComputerSession):Promise<CloudSession>{
 const popup=window.open('about:blank','calendar182-github-signin','popup,width=600,height=750')
 if(!popup)throw Error('Allow the GitHub sign-in popup and try again.')
 const verifier=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)))
 const proof=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
 return new Promise((resolve,reject)=>{
  let consumed=false
  const cleanup=()=>{window.removeEventListener('message',receive);clearInterval(closed);clearTimeout(timeout)}
  const receive=(event:MessageEvent)=>{
   if(event.origin!==base||event.source!==popup||event.data?.type!=='calendar182-github-login'||!tokenPattern.test(event.data.code||'')||consumed)return
   consumed=true;cleanup();popup.close()
   client.accept(event.data.code,verifier,expected).then(resolve,reject)
  }
  const closed=setInterval(()=>{if(popup.closed&&!consumed){cleanup();reject(Error('GitHub sign-in closed. Your local changes are retained.'))}},500)
  const timeout=setTimeout(()=>{cleanup();popup.close();reject(Error('GitHub sign-in timed out. Try again.'))},600000)
  window.addEventListener('message',receive)
  popup.location.href=`${base}/auth/start?challenge=${encodeURIComponent(proof)}`
 })
}
