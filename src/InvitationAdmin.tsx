import {useState} from 'react'
import type {CloudClient} from './cloudClient'
type Kind='invite'|'recover'
export function InvitationAdmin({client}:{client:CloudClient}){
 const [username,setUsername]=useState(''),[issued,setIssued]=useState<{code:string;expiresAt:string;kind:Kind;username?:string}|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState<{kind:Kind;message:string}|null>(null)
 async function issue(kind:Kind){
  setBusy(true);setError(null);setIssued(null)
  try{const value=await client.api('invitations',{kind,...(kind==='recover'?{username}:{})}) as {code:string;expiresAt:string};setIssued({...value,kind,...(kind==='recover'?{username}:{})})}catch(e){setError({kind,message:e instanceof Error?e.message:'Could not issue code.'})}finally{setBusy(false)}
 }
 function result(kind:Kind){return <>{issued?.kind===kind&&<div className="issued-code-result" role="status"><p>{kind==='invite'?'Invitation':'Recovery'} code{issued.username?` for ${issued.username}`:''} · Expires {new Date(issued.expiresAt).toLocaleString()}</p><textarea readOnly aria-label="Issued code" value={issued.code}/><p>Shown here once; do not put this code in a public link.</p><button onClick={()=>setIssued(null)}>Hide code</button></div>}{error?.kind===kind&&<p role="alert">{error.message}</p>}</>}
 return <details className="invitation-admin"><summary>Owner · Invitations and recovery</summary><section className="owner-code-section" aria-label="Invitations"><h3>Invitations</h3><p>Give each tester their own invitation code through a private channel. Invitations expire after 24 hours and can be used once.</p><button disabled={busy} onClick={()=>void issue('invite')}>Create invitation code</button>{result('invite')}</section><section className="owner-code-section" aria-label="Account recovery"><h3>Account recovery</h3><p>Verify the tester’s identity before creating a recovery code. Recovery codes expire after 1 hour and can be used once. Creating a new recovery code invalidates the previous code for that account.</p><label>Recovery username<input value={username} autoComplete="off" onChange={e=>setUsername(e.target.value)}/></label><button disabled={busy||!username.trim()} onClick={()=>void issue('recover')}>Create recovery code</button>{result('recover')}</section></details>
}
