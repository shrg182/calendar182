import {useState} from 'react'
import type {CloudClient} from './cloudClient'
export function InvitationAdmin({client}:{client:CloudClient}){
 const [username,setUsername]=useState(''),[issued,setIssued]=useState<{code:string;expiresAt:string;kind:string}|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('')
 async function issue(kind:'invite'|'recover'){
  setBusy(true);setError('');setIssued(null)
  try{const value=await client.api('invitations',{kind,...(kind==='recover'?{username}:{})}) as {code:string;expiresAt:string;kind:string};setIssued(value)}catch(e){setError(e instanceof Error?e.message:'Could not issue code.')}finally{setBusy(false)}
 }
 return <details className="invitation-admin"><summary>Owner · Invitations and recovery</summary><p>Give each tester their own invitation code through a private channel. Recovery requires verifying the tester’s identity first.</p><button disabled={busy} onClick={()=>void issue('invite')}>Create invitation code</button><label>Recovery username<input value={username} autoComplete="off" onChange={e=>setUsername(e.target.value)}/></label><button disabled={busy||!username} onClick={()=>void issue('recover')}>Create recovery code</button>{issued&&<div role="status"><p>{issued.kind==='invite'?'Invitation':'Recovery'} code · Expires {new Date(issued.expiresAt).toLocaleString()}</p><textarea readOnly aria-label="Issued code" value={issued.code}/><p>Shown here once; do not put this code in a public link.</p><button onClick={()=>setIssued(null)}>Hide code</button></div>}{error&&<p role="alert">{error}</p>}</details>
}
