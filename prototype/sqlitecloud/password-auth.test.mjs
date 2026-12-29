import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './test-support.mjs';
import {emptySettings} from '../../src/shensha.ts';
const settings={PASSWORD_LOGIN_ENABLED:'true',PASSWORD_ADMIN_GITHUB_IDS:'101'};
const password='synthetic passphrase for testing only';
const data=async response=>({status:response.status,body:await response.json()});
async function invited(h,owner,name='tester_one'){
 const issued=await data(await h.request('/api/invitations',{kind:'invite'},owner.token));assert.equal(issued.status,200);
 const result=await data(await h.request('/auth/register',{invitation:issued.body.code,username:name,password}));assert.equal(result.status,200);
 const login=await data(await h.request('/auth/password',{username:name,password}));assert.equal(login.status,200);
 return {user:login.body,code:issued.body.code};
}
test('password feature is off by default and invitations require the explicit owner role',async t=>{
 const off=fixture(t);assert.deepEqual(await (await off.request('/auth/options')).json(),{passwordLogin:false});assert.equal((await off.request('/auth/register',{})).status,404);
 const h=fixture(t,settings),owner=await h.login(),other=await h.login(202);
 assert.equal((await h.request('/api/invitations',{kind:'invite'})).status,401);
 assert.equal((await h.request('/api/invitations',{kind:'invite'},other.token)).status,403);
 const issued=await data(await h.request('/api/invitations',{kind:'invite'},owner.token));assert.equal(issued.status,200);
 assert.equal(h.db.prepare('SELECT hash FROM c182_invitations').get().hash===issued.body.code,false);
});
test('invited registration is single use, keeps hashes only, normalizes names and returns no automatic session',async t=>{
 const h=fixture(t,settings),owner=await h.login(),{user,code}=await invited(h,owner);
 assert.match(user.account,/^c182-[a-f0-9]{64}$/);
 assert.equal((await h.request('/auth/register',{invitation:code,username:'another',password})).status,403);
 const dump=JSON.stringify(h.db.prepare('SELECT * FROM c182_users').all());assert.equal(dump.includes(password),false);assert.match(dump,/pbkdf2-sha256\$600000/);
 const valid=await data(await h.request('/auth/password',{username:'TESTER_ONE',password}));assert.equal(valid.status,200);assert.equal(valid.body.account,user.account);
 assert.equal((await h.request('/auth/password',{username:'tester_one',password:'incorrect long passphrase'})).status,401);
 assert.equal((await h.request('/auth/password',{username:'unknown_name',password})).status,401);
 assert.equal(JSON.stringify(h.calls).includes(password),false);
});
test('password users cannot cross account boundaries or issue invitations; disabled users fail immediately',async t=>{
 const h=fixture(t,settings),owner=await h.login(),a=(await invited(h,owner,'tester_a')).user,b=(await invited(h,owner,'tester_b')).user;
 const value=emptySettings();value.zone='Asia/Shanghai';
 const result=await data(await h.request('/api/shensha',{epoch:a.epoch,operation:{id:'password-settings-00001',base:0,settings:value}},a.token));assert.equal(result.body.accepted,true);
 assert.equal((await (await h.request('/api/shensha',undefined,b.token)).json()).settings,null);
 assert.equal((await h.request('/api/shensha',undefined,a.token,{'X-Calendar-Account':b.account})).status,401);
 assert.equal((await h.request('/api/invitations',{kind:'invite'},a.token)).status,403);
 h.db.prepare('UPDATE c182_users SET disabled=1 WHERE account=?').run(a.account);
 assert.equal((await h.request('/api/session',undefined,a.token)).status,401);
 assert.equal((await h.request('/auth/password',{username:'tester_a',password})).status,401);
});
test('owner-assisted recovery is one use, replaces only the target credentials and revokes all old sessions',async t=>{
 const h=fixture(t,settings),owner=await h.login(),a=(await invited(h,owner)).user;
 const second=(await (await h.request('/auth/password',{username:'tester_one',password})).json());
 const issued=await data(await h.request('/api/invitations',{kind:'recover',username:'tester_one'},owner.token));assert.equal(issued.status,200);
 const replacement='a different synthetic test passphrase';
 assert.equal((await h.request('/auth/recover',{recovery:issued.body.code,password:replacement})).status,200);
 assert.equal((await h.request('/auth/recover',{recovery:issued.body.code,password:replacement})).status,403);
 for(const token of [a.token,second.token])assert.equal((await h.request('/api/session',undefined,token)).status,401);
 assert.equal((await h.request('/auth/password',{username:'tester_one',password})).status,401);
 assert.equal((await h.request('/auth/password',{username:'tester_one',password:replacement})).status,200);
 assert.equal((await h.request('/api/session',undefined,owner.token)).status,200);
});
test('expiry, CSRF, weak passwords, concurrency and rate limiting fail closed',async t=>{
 const h=fixture(t,settings),owner=await h.login();
 assert.equal((await h.request('/auth/password',{username:'tester_one',password},{},{Origin:'https://evil.test'})).status,403);
 const issued=await (await h.request('/api/invitations',{kind:'invite'},owner.token)).json();
 assert.equal((await h.request('/auth/register',{invitation:issued.code,username:'tester_one',password:'short'})).status,400);
 const responses=await Promise.all(['tester_one','tester_two'].map(username=>h.request('/auth/register',{invitation:issued.code,username,password})));assert.equal(responses.filter(r=>r.status===200).length,1);
 const expired=await (await h.request('/api/invitations',{kind:'invite'},owner.token)).json();h.advance(86401);
 assert.equal((await h.request('/auth/register',{invitation:expired.code,username:'expired',password})).status,403);
 for(let i=0;i<11;i++)await h.request('/auth/password',{username:'not_present',password});
 assert.equal((await h.request('/auth/password',{username:'not_present',password})).status,429);
});
test('credential-version binding rejects sessions even when post-recovery session deletion is interrupted',async t=>{
 const h=fixture(t,settings),owner=await h.login(),a=(await invited(h,owner)).user;
 h.db.prepare('UPDATE c182_users SET credential_version=credential_version+1 WHERE account=?').run(a.account);
 assert.equal((await h.request('/api/session',undefined,a.token)).status,401);
});
test('issuing a replacement recovery code invalidates the previous code immediately',async t=>{
 const h=fixture(t,settings),owner=await h.login();await invited(h,owner);
 const issue=async()=>(await (await h.request('/api/invitations',{kind:'recover',username:'tester_one'},owner.token)).json()).code;
 const first=await issue(),second=await issue();
 assert.equal((await h.request('/auth/recover',{recovery:first,password:'first replacement passphrase'})).status,403);
 assert.equal((await h.request('/auth/recover',{recovery:second,password:'second replacement passphrase'})).status,200);
});
test('additive migration preserves legacy notes, settings, sessions and service epoch',async()=>{
 const {DatabaseSync}=await import('node:sqlite'),{readFileSync}=await import('node:fs');
 const db=new DatabaseSync(':memory:');
 try{
  const current=readFileSync(new URL('./schema.sql',import.meta.url),'utf8');db.exec(current.slice(0,current.indexOf('CREATE TABLE c182_users'))+'COMMIT;');
  const epoch=db.prepare("SELECT value FROM c182_meta WHERE key='epoch'").get().value;
  db.prepare('INSERT INTO c182_sessions VALUES (?,?,?,?)').run('a'.repeat(64),'github-101','owner',9999999999);
  db.prepare('INSERT INTO c182_changes(account,id,date,text,deleted) VALUES (?,?,?,?,?)').run('github-101','preserved-note-00001','2026-12-16','synthetic legacy note',0);
  db.prepare('INSERT INTO c182_settings(account,id,base,settings) VALUES (?,?,?,?)').run('github-101','preserved-settings-0001',0,JSON.stringify(emptySettings()));
  db.exec(readFileSync(new URL('./migrations/001_password_accounts.sql',import.meta.url),'utf8'));
  db.exec(readFileSync(new URL('./migrations/002_username_display.sql',import.meta.url),'utf8'));
  assert.ok(db.prepare('PRAGMA table_info(c182_users)').all().some(column=>column.name==='display_username'));
  assert.equal(db.prepare("SELECT value FROM c182_meta WHERE key='epoch'").get().value,epoch);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM c182_sessions').get().n,1);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM c182_settings').get().n,1);assert.equal(db.prepare('SELECT text FROM c182_changes').get().text,'synthetic legacy note');
 }finally{db.close();}
});
test('unsupported hashing runtime does not consume an invitation or create a weakened credential',async t=>{
 const h=fixture(t,settings),owner=await h.login(),issued=await (await h.request('/api/invitations',{kind:'invite'},owner.token)).json();
 const original=crypto.subtle.deriveBits;
 try{
  crypto.subtle.deriveBits=async()=>{throw new DOMException('Synthetic unsupported iteration count','NotSupportedError');};
  assert.equal((await h.request('/auth/register',{invitation:issued.code,username:'unsupported',password})).status,503);
  assert.equal(h.db.prepare('SELECT COUNT(*) AS n FROM c182_users').get().n,0);assert.equal(h.db.prepare('SELECT COUNT(*) AS n FROM c182_invitations').get().n,1);
 }finally{crypto.subtle.deriveBits=original;}
});
test('registered spelling is preserved while login and uniqueness remain case-insensitive',async t=>{
 const h=fixture(t,settings),owner=await h.login(),{user}=await invited(h,owner,'Calendar182');
 assert.equal(user.login,'Calendar182');
 const row=h.db.prepare('SELECT username,display_username FROM c182_users').get();assert.equal(row.username,'calendar182');assert.equal(row.display_username,'Calendar182');
 const lower=await data(await h.request('/auth/password',{username:'calendar182',password}));assert.equal(lower.status,200);assert.equal(lower.body.account,user.account);assert.equal(lower.body.login,'Calendar182');
 const code=(await (await h.request('/api/invitations',{kind:'invite'},owner.token)).json()).code;
 assert.equal((await h.request('/auth/register',{invitation:code,username:'CALENDAR182',password})).status,409);
 // A migrated account can recover preferred casing once, with proof of its password.
 h.db.prepare('UPDATE c182_users SET display_username=NULL WHERE account=?').run(user.account);
 assert.equal((await h.request('/auth/password',{username:'CaLeNdAr182',password:'incorrect but long enough'})).status,401);
 assert.equal(h.db.prepare('SELECT display_username FROM c182_users').get().display_username,null);
 const adopted=await data(await h.request('/auth/password',{username:'CaLeNdAr182',password}));assert.equal(adopted.body.login,'CaLeNdAr182');
 assert.equal((await (await h.request('/auth/password',{username:'CALENDAR182',password})).json()).login,'CaLeNdAr182');
});

test('invitation lasts 24 hours and recovery lasts one hour',async t=>{
 const h=fixture(t,settings),owner=await h.login();await invited(h,owner);
 const start=Date.parse('2026-12-02T15:00:00Z');
 const invite=await data(await h.request('/api/invitations',{kind:'invite'},owner.token));
 const recovery=await data(await h.request('/api/invitations',{kind:'recover',username:'tester_one'},owner.token));
 assert.equal(Date.parse(invite.body.expiresAt)-start,86400*1000);
 assert.equal(Date.parse(recovery.body.expiresAt)-start,3600*1000);
 h.advance(3600);
 assert.equal((await h.request('/auth/recover',{recovery:recovery.body.code,password:'replacement synthetic passphrase'})).status,403);
 assert.equal((await h.request('/auth/register',{invitation:invite.body.code,username:'later_tester',password})).status,200);
});
