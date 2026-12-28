// Production Node HTTP adapter. No local database, synthetic owner or test login routes.
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import service from './worker.mjs';
export function validateNodeEnvironment(env){
 if(env.LOCAL_TEST_ONLY==='true')throw Error('The public server cannot enable local test authentication.');
 for(const key of ['CLIENT_URL','BACKEND_URL']){const url=new URL(env[key]);if(url.protocol!=='https:'||url.username||url.password||url.hash||url.search)throw Error('Use public HTTPS service URLs.');if(key==='BACKEND_URL'&&url.pathname!=='/')throw Error('Backend URL must be an origin.');}
 for(const key of ['GITHUB_CLIENT_ID','GITHUB_CLIENT_SECRET','SQLITE_CLOUD_API_KEY','SQLITE_CLOUD_GATEWAY','SQLITE_CLOUD_DATABASE','ALLOWED_GITHUB_IDS','PASSWORD_ADMIN_GITHUB_IDS'])if(!env[key]||/REPLACE-/i.test(env[key]))throw Error(`Configure ${key} privately before starting the trial backend.`);
 if(env.SQLITE_CLOUD_DATABASE==='calendar182_cloud_test.sqlite')throw Error('Use the separate remote trial database.');
 return env;
}
export function createNodeServer(env,handler=service){
 const base=new URL(env.BACKEND_URL);
 return createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,base);
   if(['/local-test-owner','/local-owner-session','/refresh-preview'].includes(url.pathname)){res.writeHead(404).end();return;}
   if(url.origin!==base.origin){res.writeHead(400).end();return;}
   const chunks=[];let size=0;
   for await(const chunk of req){size+=chunk.length;if(size>160000){res.writeHead(413,{'Cache-Control':'no-store'}).end();return;}chunks.push(chunk)}
   const headers=new Headers();for(const [key,value] of Object.entries(req.headers))if(value!==undefined)headers.set(key,Array.isArray(value)?value.join(', '):value);
   // Do not trust a caller-supplied Cloudflare IP header on a non-Cloudflare host.
   // Shared reverse-proxy socket IPs produce stricter shared rate-limit buckets.
   headers.set('CF-Connecting-IP',req.socket.remoteAddress||'shared-proxy');
   const response=await handler.fetch(new Request(url,{method:req.method,headers,...(chunks.length?{body:Buffer.concat(chunks)}:{})}),env);
   const body=Buffer.from(await response.arrayBuffer());res.writeHead(response.status,Object.fromEntries(response.headers));res.end(body);
  }catch{if(!res.headersSent)res.writeHead(503,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({error:'Trial service unavailable. Local changes are retained.'}))}
 });
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const env=validateNodeEnvironment({...process.env,BACKEND_URL:process.env.BACKEND_URL||process.env.RENDER_EXTERNAL_URL});
 const port=Number(process.env.PORT||10000);if(!Number.isSafeInteger(port)||port<1||port>65535)throw Error('Invalid server port.');
 const server=createNodeServer(env);server.requestTimeout=25000;server.headersTimeout=10000;server.listen(port,'0.0.0.0',()=>console.log('Calendar182 remote trial backend listening.'));
 for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.close(()=>process.exit(0)));
}
