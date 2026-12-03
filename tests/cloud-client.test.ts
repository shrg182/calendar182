import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cloudServiceUrl,createCloudClient,parseCloudSession} from '../src/cloudClient.ts'

function memory(){
 const values=new Map<string,string>()
 return {get length(){return values.size},clear(){values.clear()},getItem(key:string){return values.get(key)??null},setItem(key:string,value:string){values.set(key,value)},removeItem(key:string){values.delete(key)},key(n:number){return [...values.keys()][n]??null}} satisfies Storage
}
const identity={account:'github-101',epoch:'a'.repeat(32),login:'user-101',expiresAt:'2026-12-02T16:00:00Z'}
test('cloud service accepts HTTPS and deliberate local harness only',()=>{
 assert.equal(cloudServiceUrl('https://calendar-sync.example/'),'https://calendar-sync.example')
 for(const raw of ['http://example.com','https://user:pass@example.com','https://example.com/path','https://example.com/?token=secret','https://example.com/#secret'])assert.throws(()=>cloudServiceUrl(raw))
 assert.throws(()=>cloudServiceUrl('http://localhost:8794'))
 assert.equal(cloudServiceUrl('http://localhost:8794',true),'http://localhost:8794')
 assert.throws(()=>parseCloudSession({...identity,account:'account-a'}))
})
test('cloud token is tab-scoped, reconnect verifies identity, sign-out revokes before forgetting',async()=>{
 const storage=memory(),calls:{url:string;body:unknown;authorization:string|null}[]=[]
 let next={...identity,token:'b'.repeat(64)},logoutWorks=true
 const fake:typeof fetch=async(input,init)=>{
  const url=String(input),headers=new Headers(init?.headers)
  calls.push({url,body:init?.body?JSON.parse(String(init.body)):null,authorization:headers.get('Authorization')})
  assert.equal(init?.credentials,'omit');assert.equal(init?.redirect,'error')
  if(url.endsWith('/auth/exchange'))return Response.json(next)
  if(url.endsWith('/auth/logout'))return Response.json({signedOut:true},{status:logoutWorks?200:503})
  if(url.endsWith('/api/session'))return Response.json(identity)
  return Response.json({error:'private backend details never displayed'},{status:401})
 }
 const client=createCloudClient('https://api.example',storage,fake)
 await client.accept('c'.repeat(64),'d'.repeat(64))
 assert.equal(calls[0].authorization,null)
 const saved=JSON.parse(storage.getItem('calendar182.cloud-identity.v1:https://api.example')!)
 assert.deepEqual(saved,identity);assert.equal('token' in saved,false)
 await client.session();assert.equal(calls.at(-1)?.authorization,`Bearer ${'b'.repeat(64)}`)
 next={...identity,account:'github-202',token:'e'.repeat(64)}
 await assert.rejects(client.accept('c'.repeat(64),'d'.repeat(64),identity),/same account/)
 assert.equal(calls.at(-1)?.authorization,`Bearer ${'e'.repeat(64)}`)
 await client.session();assert.equal(calls.at(-1)?.authorization,`Bearer ${'b'.repeat(64)}`)
 await assert.rejects(client.api('not-allowed'),error=>error instanceof Error&&!error.message.includes('private backend'))
 logoutWorks=false;await assert.rejects(client.logout());assert.equal(client.remembered()?.account,identity.account)
 logoutWorks=true;await client.logout();assert.equal(storage.length,0)
})
