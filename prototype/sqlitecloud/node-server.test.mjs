import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createNodeServer,validateNodeEnvironment} from './node-server.mjs';
import {fixture} from './test-support.mjs';
import {digest} from './worker.mjs';
test('Node adapter preserves sessions, origin isolation and blocks synthetic-owner routes',async t=>{
 const h=fixture(t,{PASSWORD_LOGIN_ENABLED:'true',PASSWORD_ADMIN_GITHUB_IDS:'101'}),token='b'.repeat(64);h.db.prepare('INSERT INTO c182_sessions VALUES (?,?,?,?)').run(await digest(token),'github-101','owner-101',Math.floor(Date.now()/1000)+3600);
 const server=createNodeServer(h.env,h.service);await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>new Promise(resolve=>{server.closeAllConnections();server.close(resolve)}));const base=`http://127.0.0.1:${server.address().port}`;
 assert.equal((await fetch(base+'/health')).status,200);
 const r=await fetch(base+'/api/session',{headers:{Origin:'https://calendar.test',Authorization:`Bearer ${token}`}});assert.equal(r.status,200);assert.equal((await r.json()).account,'github-101');
 assert.equal((await fetch(base+'/api/session',{headers:{Origin:'https://foreign.invalid',Authorization:`Bearer ${token}`}})).status,403);
 const headers={Origin:'https://calendar.test',Authorization:`Bearer ${token}`,'Content-Type':'application/json'};const invited=await fetch(base+'/api/invitations',{method:'POST',headers,body:JSON.stringify({kind:'invite'})});assert.equal(invited.status,200);const code=(await invited.json()).code;const registered=await fetch(base+'/auth/register',{method:'POST',headers:{Origin:headers.Origin,'Content-Type':'application/json'},body:JSON.stringify({invitation:code,username:'node_trial',password:'synthetic Node runtime passphrase'})});assert.equal(registered.status,200);const logged=await fetch(base+'/auth/password',{method:'POST',headers:{Origin:headers.Origin,'Content-Type':'application/json'},body:JSON.stringify({username:'node_trial',password:'synthetic Node runtime passphrase'})});assert.equal(logged.status,200);assert.match((await logged.json()).account,/^c182-/);
 assert.equal((await fetch(base+'/local-test-owner')).status,404);
 assert.equal((await fetch(base+'/local-owner-session',{method:'POST',headers:{Origin:'https://calendar.test'}})).status,404);
 assert.equal((await fetch(base+'/api/operations',{method:'POST',body:'x'.repeat(160001)})).status,413);
 assert.throws(()=>validateNodeEnvironment({...h.env,LOCAL_TEST_ONLY:'true'}));
});
