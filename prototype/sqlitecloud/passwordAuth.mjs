// Invite-only app identities. No real passwords or invitation codes in logs or URLs.
const encoder=new TextEncoder();
const codePattern=/^[a-f0-9]{64}$/;
export const appAccountPattern=/^c182-[a-f0-9]{64}$/;
export const passwordIterations=600000;
const hex=bytes=>[...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('');
function validPassword(value){return typeof value==='string'&&value.length>=15&&value.length<=128&&value.isWellFormed();}
export function normalizeUsername(value){return typeof value==='string'&&/^[a-z][a-z0-9_-]{2,31}$/i.test(value)?value.toLowerCase():null;}
export async function passwordHash(password,salt=crypto.getRandomValues(new Uint8Array(32))){
 const key=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:passwordIterations},key,256);
 return `pbkdf2-sha256$${passwordIterations}$${hex(salt)}$${hex(bits)}`;
}
export async function verifyPassword(password,stored){
 if(!validPassword(password))return false;
 const parts=stored.split('$');if(parts.length!==4||parts[0]!=='pbkdf2-sha256'||parts[1]!==String(passwordIterations)||!codePattern.test(parts[2])||!codePattern.test(parts[3]))return false;
 const salt=Uint8Array.from(parts[2].match(/../g),byte=>parseInt(byte,16));
 const computed=await passwordHash(password,salt);
 const a=encoder.encode(computed),b=encoder.encode(stored);let diff=a.length^b.length;for(let i=0;i<a.length;i++)diff|=a[i]^(b[i]||0);return diff===0;
}
export async function passwordRoute(ctx){
 const {request,path,env,query,time,json,fail,digest,randomToken,readJson,sessionData,session}=ctx;
 const enabled=env.PASSWORD_LOGIN_ENABLED==='true';
 if(path==='/auth/options'&&request.method==='GET')return json({passwordLogin:enabled});
 const routes=['/auth/register','/auth/password','/auth/recover','/api/invitations'];
 if(!routes.includes(path))return null;
 if(!enabled)fail(404,'Not found.');
 if(request.method!=='POST')fail(405,'Method not allowed.');
 const data=await readJson(request,4096);
 const admins=(env.PASSWORD_ADMIN_GITHUB_IDS||'').split(',').filter(value=>/^[1-9][0-9]{0,19}$/.test(value));
 if(!admins.length)fail(503,'Password account administration is not configured.');
 for(const table of ['c182_limits','c182_invitations','c182_password_sessions','c182_sessions'])await query(`DELETE FROM ${table} WHERE expires<=?`,[time]);
 // Native 600k PBKDF2 may be unsupported by a hosting runtime. Never downgrade it.
 async function hash(password){try{return await passwordHash(password);}catch{fail(503,'Password sign-in is unavailable in this runtime. Existing accounts are unchanged.');}}
 async function limit(scope,maximum){
  const key=await digest(`password:${env.GITHUB_CLIENT_SECRET}:${scope}:${Math.floor(time/600)}`);
  const rows=await query('INSERT INTO c182_limits(key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count',[key,time+1200]);
  if(rows[0]?.count>maximum)fail(429,'Too many attempts. Try again later.');
 }
 if(path==='/api/invitations'){
  if(!session||!admins.includes(session.account.replace(/^github-/,''))||!session.account.startsWith('github-'))fail(403,'Owner access required.');
  await limit(`admin:${session.account}`,20);
  if(!['invite','recover'].includes(data.kind))fail(400,'Choose invitation or recovery.');
  let account=null,version=null;
  if(data.kind==='recover'){
   const username=normalizeUsername(data.username);if(!username)fail(400,'Enter a valid username.');
   const users=await query('SELECT account,credential_version FROM c182_users WHERE username=? AND disabled=0',[username]);
   if(users.length!==1)fail(404,'Active account not found.');account=users[0].account;version=users[0].credential_version;
  }
  if(data.kind==='recover')await query("DELETE FROM c182_invitations WHERE kind='recover' AND account=?",[account]);
  const code=randomToken(),expires=time+(data.kind==='invite'?86400:3600);
  await query('INSERT INTO c182_invitations VALUES (?,?,?,?,?,?)',[await digest(code),data.kind,account,expires,session.account,version]);
  return json({kind:data.kind,code,expiresAt:new Date(expires*1000).toISOString()});
 }
 await limit(`ip:${request.headers.get('CF-Connecting-IP')||'local'}`,20);
 const username=normalizeUsername(data.username);
 if(path==='/auth/password'){
  await query('DELETE FROM c182_password_sessions WHERE expires<=?',[time]);
  if(!username||!validPassword(data.password))fail(401,'Incorrect username or password.');
  await limit(`user:${username}`,10);
  const users=await query('SELECT account,username,password_hash FROM c182_users WHERE username=? AND disabled=0',[username]);
  // Same expensive work for an unknown username. The dummy hash reveals no credentials.
  const dummy=`pbkdf2-sha256$${passwordIterations}$${'0'.repeat(64)}$${'0'.repeat(64)}`;
  let matches;try{matches=await verifyPassword(data.password,users[0]?.password_hash||dummy);}catch{fail(503,'Password sign-in is unavailable in this runtime.');}
  if(users.length!==1||!matches)fail(401,'Incorrect username or password.');
  const bearer=randomToken(),user=users[0],expires=time+3600;
  // Legacy lowercase-only accounts adopt the spelling entered on a successful login.
  // Later case-insensitive logins do not overwrite a saved display spelling.
  await query('UPDATE c182_users SET display_username=? WHERE account=? AND display_username IS NULL AND password_hash=? AND disabled=0',[data.username,user.account,user.password_hash]);
  // Bind session creation to the exact verified credential, including concurrent recovery.
  const inserted=await query('INSERT INTO c182_sessions(hash,account,login,expires) SELECT ?,account,COALESCE(display_username,username),? FROM c182_users WHERE account=? AND password_hash=? AND disabled=0 RETURNING account,login,expires',[await digest(bearer),expires,user.account,user.password_hash]);
  if(inserted.length!==1)fail(401,'Sign in again.');
  const bound=await query('INSERT INTO c182_password_sessions SELECT ?,account,credential_version,? FROM c182_users WHERE account=? AND password_hash=? AND disabled=0 RETURNING hash',[await digest(bearer),expires,user.account,user.password_hash]);
  if(bound.length!==1)fail(401,'Sign in again.');
  return json({...await sessionData(inserted[0]),token:bearer});
 }
 const code=path==='/auth/register'?data.invitation:data.recovery;
 if(!codePattern.test(code||''))fail(400,'Enter a valid invitation or recovery code.');
 if(!validPassword(data.password))fail(400,'Use a password of 15–128 characters.');
 const codeHash=await digest(code),kind=path==='/auth/register'?'invite':'recover';
 const invitations=await query('SELECT account FROM c182_invitations WHERE hash=? AND kind=? AND expires>?',[codeHash,kind,time]);
 if(invitations.length!==1)fail(403,'The code is invalid, expired or already used.');
 if(kind==='invite'){
  if(!username)fail(400,'Use 3–32 letters, digits, underscores or hyphens, beginning with a letter.');
  if((await query('SELECT account FROM c182_users WHERE username=?',[username])).length)fail(409,'That username is unavailable.');
  if((await query('SELECT account FROM c182_users WHERE invitation_hash=?',[codeHash])).length)fail(403,'The code is invalid, expired or already used.');
  const hashed=await hash(data.password),account=`c182-${randomToken()}`;
  let inserted;
  try{inserted=await query('INSERT INTO c182_users(account,username,display_username,password_hash,invitation_hash) SELECT ?,?,?,?,hash FROM c182_invitations WHERE hash=? AND kind=? AND expires>? AND NOT EXISTS (SELECT 1 FROM c182_users WHERE invitation_hash=?) RETURNING account',[account,username,data.username,hashed,codeHash,kind,time,codeHash]);}
  catch{fail(409,'The invitation or username is no longer available.');}
  if(inserted.length!==1)fail(403,'The code is invalid, expired or already used.');
  await query('DELETE FROM c182_invitations WHERE hash=?',[codeHash]);
  return json({created:true,username:data.username}); // Explicit sign-in, no credentials persisted by the browser.
 }
 const hashed=await hash(data.password);
 // Claim the recovery capability once before modifying credentials. If a later storage
 // operation fails, the owner must issue a fresh code; do not report false success.
 const claimed=await query('DELETE FROM c182_invitations WHERE hash=? AND kind=? AND expires>? RETURNING account,credential_version',[codeHash,kind,time]);
 if(claimed.length!==1)fail(403,'The code is invalid, expired or already used.');
 const changed=await query('UPDATE c182_users SET password_hash=?,credential_version=credential_version+1 WHERE account=? AND disabled=0 AND credential_version=? RETURNING account',[hashed,claimed[0].account,claimed[0].credential_version]);
 if(changed.length!==1)fail(403,'Recovery is unavailable.');
 await query('DELETE FROM c182_sessions WHERE account=?',[claimed[0].account]);
 return json({recovered:true});
}
