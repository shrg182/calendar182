import {useState} from 'react'
import type {CloudClient,CloudSession} from './cloudClient'
export function PasswordLogin({client,onSession,expected}:{client:CloudClient;onSession:(session:CloudSession)=>void;expected?:CloudSession}){
 const [mode,setMode]=useState<'login'|'register'|'recover'>('login'),[username,setUsername]=useState(expected?.login||''),[password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[code,setCode]=useState(''),[busy,setBusy]=useState(false),[status,setStatus]=useState('')
 async function submit(event:React.SubmitEvent<HTMLFormElement>){
  event.preventDefault();if(busy)return;setStatus('');
  if(mode!=='login'&&password!==confirm){setStatus('Passwords do not match.');return;}
  setBusy(true)
  try{
   if(mode==='login')onSession(await client.passwordSignIn(username,password,expected));
   else if(mode==='register'){await client.register(code,username,password);setMode('login');setCode('');setStatus('Account created. Sign in with your username and password.');}
   else{await client.recover(code,password);setCode('');setMode('login');setStatus('Password replaced. Previous sessions are revoked. Sign in again.');}
  }catch(error){setStatus(error instanceof Error?error.message:'Could not complete sign-in.');}
  finally{setPassword('');setConfirm('');setBusy(false)}
 }
 return <section className="password-login" aria-label="Calendar182 account"><h2>{mode==='login'?'Sign in to Calendar182':mode==='register'?'Create invited account':'Recover account'}</h2><p>{expected?'Reconnect the same account. Saved data and drafts stay here.':'An invitation is required to create an account. GitHub is not required for invited testers.'}</p><form onSubmit={event=>void submit(event)}><fieldset disabled={busy}>
 {mode!=='recover'&&<label>Username<input autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={32} pattern="[A-Za-z][A-Za-z0-9_-]{2,31}" value={username} onChange={e=>setUsername(e.target.value)}/></label>}
 {mode!=='recover'&&<p>Username: 3–32 English letters, digits, underscores (_) or hyphens (-); start with a letter. No spaces. Your capitalization is preserved; sign-in ignores case.</p>}
 {mode!=='login'&&<label>{mode==='register'?'Invitation code':'Recovery code'}<input required autoComplete="off" spellCheck={false} value={code} onChange={e=>setCode(e.target.value.trim())}/></label>}
 <label>{mode==='login'?'Password':'New password'}<input type="password" required autoComplete={mode==='login'?'current-password':'new-password'} minLength={mode==='login'?undefined:15} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)}/></label>
 {mode!=='login'&&<><p>Use 15–128 characters. Spaces and passphrases are supported.</p><label>Confirm password<input type="password" required autoComplete="new-password" maxLength={128} value={confirm} onChange={e=>setConfirm(e.target.value)}/></label></>}
 <button type="submit">{busy?'Please wait…':mode==='login'?'Sign in':mode==='register'?'Create account':'Set new password'}</button>
 </fieldset></form><div className="note-actions">{(['login','register','recover'] as const).filter(next=>next!==mode&&(!expected||next==='recover'||next==='login')).map(next=><button type="button" key={next} disabled={busy} onClick={()=>{setMode(next);setPassword('');setConfirm('');setCode('');setStatus('')}}>{next==='login'?'Back to sign in':next==='register'?'Have an invitation?':'Recover account'}</button>)}</div>{mode==='recover'&&<p>Ask the calendar owner for a recovery code after verifying your identity. Codes expire after 30 minutes and can be used once. No email recovery service is connected.</p>}<p role="status">{status}</p></section>
}
