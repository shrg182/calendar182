// Local-only development harness. Never publish this server or reuse its owner shortcut.
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,existsSync,mkdirSync,chmodSync} from 'node:fs';
import {resolve} from 'node:path';
import {createService,digest,randomToken} from '../prototype/sqlitecloud/worker.mjs';
const root=resolve(process.env.PASSWORD_PREVIEW_DIST||'/tmp/calendar182-password-preview');
const dir='/tmp/calendar182-password-local';mkdirSync(dir,{recursive:true,mode:0o700});chmodSync(dir,0o700);
const file=dir+'/test.sqlite',fresh=!existsSync(file),db=new DatabaseSync(file);chmodSync(file,0o600);
if(fresh)db.exec(readFileSync(new URL('../prototype/sqlitecloud/schema.sql',import.meta.url),'utf8'));
if(!db.prepare('PRAGMA table_info(c182_users)').all().some(column=>column.name==='display_username'))db.exec(readFileSync(new URL('../prototype/sqlitecloud/migrations/002_username_display.sql',import.meta.url),'utf8'));
const base='http://127.0.0.1:8781';
const env={CLIENT_URL:base+'/',BACKEND_URL:base,LOCAL_TEST_ONLY:'true',GITHUB_CLIENT_ID:'local-fixture',GITHUB_CLIENT_SECRET:'local-fixture-not-a-provider-secret',ALLOWED_GITHUB_IDS:'900000001',PASSWORD_LOGIN_ENABLED:'true',PASSWORD_ADMIN_GITHUB_IDS:'900000001'};
const query=async(sql,bind=[])=>db.prepare(sql).all(...bind);
const service=createService({query,fetcher:async()=>{throw Error('External identity providers are not used by this local harness.')}});
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,base);
  if(req.headers.host!=='127.0.0.1:8781'){res.writeHead(403).end();return;}
  if(url.pathname==='/local-test-owner'){
   if(req.method!=='GET'||req.headers['sec-fetch-site']==='cross-site'||req.headers.origin&&req.headers.origin!==base){res.writeHead(403).end();return;}
   const token=randomToken();await query('INSERT INTO c182_sessions VALUES (?,?,?,?)',[await digest(token),'github-900000001','local-owner',Math.floor(Date.now()/1000)+3600]);
   res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"});
   res.end(`<title>Local synthetic owner</title><script>sessionStorage.setItem(${JSON.stringify('calendar182.cloud-session.v1:'+base)},${JSON.stringify(token)});location.replace('/');</script>`);return;
  }
  if(url.pathname.startsWith('/auth/')||url.pathname.startsWith('/api/')||url.pathname==='/health'){
   const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>160000){res.writeHead(413).end();return;}chunks.push(chunk);}
   const response=await service.fetch(new Request(url,{method:req.method,headers:req.headers,...(chunks.length?{body:Buffer.concat(chunks)}:{})}),env);
   const body=Buffer.from(await response.arrayBuffer());res.writeHead(response.status,Object.fromEntries(response.headers));res.end(body);return;
  }
  const target=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));if(!target.startsWith(root+'/')){res.writeHead(403).end();return;}
  const content=readFileSync(target);
  res.writeHead(200,{'Content-Type':target.endsWith('.js')?'application/javascript':target.endsWith('.css')?'text/css':target.endsWith('.svg')?'image/svg+xml':'text/html','Cache-Control':'no-store','Content-Security-Policy':"frame-ancestors 'none'"});res.end(content);
 }catch(error){if(res.writableEnded||res.destroyed)return;if(res.headersSent){res.end();return;}const status=error?.code==='ENOENT'?404:503;res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify({error:status===404?'Not found.':'Local preview unavailable.'}));}
});
server.listen(8781,'127.0.0.1',()=>console.log('Isolated password preview: '+base+' (fictional accounts only; no live services).'));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>{db.close();process.exit(0)}));
