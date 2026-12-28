// TEMPORARY isolated Worker: no credentials, database access or password input.
// Deploy only to a disposable probe Worker; remove it after runtime verification.
export default {async fetch(request){
 const url=new URL(request.url);
 if(request.method!=='GET'||url.pathname!=='/check')return new Response('Not found',{status:404});
 const start=performance.now();
 try{
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode('synthetic-runtime-check-only'),'PBKDF2',false,['deriveBits']);
  await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new Uint8Array(32),iterations:600000},key,256);
  return Response.json({supported:true,iterations:600000,elapsedMs:Math.round(performance.now()-start),note:'One invocation only; repeat hosted registration/login checks before enabling password accounts.'},{headers:{'Cache-Control':'no-store'}});
 }catch{return Response.json({supported:false,iterations:600000,note:'This runtime did not complete the required password operation. Leave password login disabled.'},{status:503,headers:{'Cache-Control':'no-store'}})}
}};
