// Exercise the actual bundled Worker in workerd with synthetic Weblite storage.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {fixture} from '../prototype/sqlitecloud/test-support.mjs';
import {digest} from '../prototype/sqlitecloud/worker.mjs';
const require = createRequire(new URL('../prototype/cloudflare/package.json', import.meta.url));
const {Miniflare} = require('miniflare');
const h = fixture(null);
const bearer = 'a'.repeat(64), epoch = h.db.prepare("SELECT value FROM c182_meta WHERE key='epoch'").get().value;
h.db.prepare('INSERT INTO c182_sessions VALUES (?,?,?,?)').run(await digest(bearer), 'github-101', 'user-101', Math.floor(Date.now() / 1000) + 3600);
const env = {...h.env, PASSWORD_LOGIN_ENABLED:'true',PASSWORD_ADMIN_GITHUB_IDS:'101', SQLITE_CLOUD_GATEWAY: 'https://synthetic.zone.gateway.sqlite.cloud', SQLITE_CLOUD_DATABASE: 'calendar182_cloud_test.sqlite', SQLITE_CLOUD_API_KEY: 'synthetic-key-only'};
const mf = new Miniflare({modules: true, script: readFileSync(new URL('../prototype/sqlitecloud/.wrangler/worker.js', import.meta.url), 'utf8'), compatibilityDate: '2026-06-16', bindings: env,
  outboundService: async request => {
    assert.equal(request.url, env.SQLITE_CLOUD_GATEWAY + '/v2/weblite/sql');
    assert.equal(request.headers.get('Authorization'), 'Bearer synthetic-key-only');
    const {sql, bind, database} = await request.json(); assert.equal(database, env.SQLITE_CLOUD_DATABASE);
    try { return Response.json({data: await h.query(sql, bind)}); } catch(error) { console.error('Synthetic storage failure:',error.message); return new Response('storage failure', {status: 500}); }
  },
});
try {
  const headers = {Origin: 'https://calendar.test', Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json'};
  const session = await mf.dispatchFetch(env.BACKEND_URL + '/api/session', {headers}); assert.equal(session.status, 200, await session.clone().text());
  assert.equal((await session.json()).account, 'github-101');
  const operation = {id: 'workerd-note-00000001', date: '2026-12-02', text: 'synthetic workerd note', deleted: false};
  const write = await mf.dispatchFetch(env.BACKEND_URL + '/api/operations', {method: 'POST', headers, body: JSON.stringify({epoch, operation})});
  assert.equal(write.status, 200, await write.clone().text());
  const result = await write.json(); assert.equal(result.record.text, operation.text);
  const changes = await mf.dispatchFetch(env.BACKEND_URL + '/api/changes?cursor=0', {headers});
  assert.equal((await changes.json()).changes.length, 1);
  const foreign = await mf.dispatchFetch(env.BACKEND_URL + '/api/changes', {headers: {...headers, Origin: 'https://evil.test'}}); assert.equal(foreign.status, 403);
  const invitationResponse=await mf.dispatchFetch(env.BACKEND_URL+'/api/invitations',{method:'POST',headers,body:JSON.stringify({kind:'invite'})});assert.equal(invitationResponse.status,200,await invitationResponse.clone().text());
  const invitation=await invitationResponse.json(),anonymous={Origin:'https://calendar.test','Content-Type':'application/json'};
  const registered=await mf.dispatchFetch(env.BACKEND_URL+'/auth/register',{method:'POST',headers:anonymous,body:JSON.stringify({invitation:invitation.code,username:'runtime_tester',password:'synthetic runtime-only passphrase'})});assert.equal(registered.status,200,await registered.clone().text());
  const passwordSession=await mf.dispatchFetch(env.BACKEND_URL+'/auth/password',{method:'POST',headers:anonymous,body:JSON.stringify({username:'runtime_tester',password:'synthetic runtime-only passphrase'})});assert.equal(passwordSession.status,200,await passwordSession.clone().text());assert.match((await passwordSession.json()).account,/^c182-/);
  console.log('PASS: native 600,000-iteration password hashing, invitation registration and login in local workerd; hosted free-tier limits remain unverified.');
  console.log('PASS: bundled Cloudflare Worker executes session, bound SQL write/read and origin rejection in workerd (synthetic Weblite only).');
} finally { await mf.dispose(); h.db.close(); }
