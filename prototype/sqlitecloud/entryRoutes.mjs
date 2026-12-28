// Feature-gated v2 entry stream; legacy data is neither converted nor modified.
export async function entryRoute({request,path,env,account,query,readJson,json,fail,epoch}){
 if(!path.startsWith('/api/v2/'))return null;
 if(env.ENTRY_V2_ENABLED!=='true')fail(404,'Entry trial is not enabled.');
 const serviceEpoch=await epoch();
 if(path==='/api/v2/capabilities'&&request.method==='GET')return json({version:2,entriesV2:true,epoch:serviceEpoch});
 if(path==='/api/v2/entries'&&request.method==='POST'){
  const data=await readJson(request),op=data.operation;
  if(data.epoch!==serviceEpoch)fail(409,'Service identity changed. Pending entries retained.');
  const value=op?.entry;
  const date=typeof value?.date==='string'?new Date(value.date+'T12:00:00Z'):null;
  if(!op||!/^[-A-Za-z0-9_:]{16,160}$/.test(op.id||'')||!Number.isSafeInteger(op.baseRevision)||op.baseRevision<0||!value||!/^((entry:[a-f0-9-]{36})|(legacy:\d{4}-\d{2}-\d{2}))$/.test(value.entryId||'')||!date||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==value.date||value.date<'1901-01-01'||value.date>'2100-12-31'||typeof value.title!=='string'||value.title.length>120||/[\r\n]/.test(value.title)||typeof value.body!=='string'||value.body.length+(value.title?value.title.length+4:0)>20000||!value.title.isWellFormed()||!value.body.isWellFormed()||typeof value.deleted!=='boolean'||(value.deleted?(value.title!==''||value.body!==''):!(value.title+value.body).trim())||!(value.time===null||typeof value.time==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(value.time))||![value.createdAt,value.updatedAt].every(time=>typeof time==='string'&&Number.isFinite(Date.parse(time))))fail(400,'Invalid entry operation.');
  const entry={entryId:value.entryId,date:value.date,title:value.title,body:value.body,time:value.time,deleted:value.deleted,createdAt:value.createdAt,updatedAt:value.updatedAt},payload=JSON.stringify(entry);
  const old=await query('SELECT revision,entry_id,base_revision,payload FROM c182_entry_changes WHERE account=? AND operation_id=?',[account,op.id]);
  if(old.length){if(old[0].entry_id!==entry.entryId||old[0].base_revision!==op.baseRevision||old[0].payload!==payload)fail(409,'Operation ID reused with different content.');return json({epoch:serviceEpoch,record:{id:op.id,revision:old[0].revision,entry}});}
  const rows=await query('INSERT INTO c182_entry_changes(account,operation_id,entry_id,base_revision,payload) SELECT ?,?,?,?,? WHERE ?=COALESCE((SELECT MAX(revision) FROM c182_entry_changes WHERE account=? AND entry_id=?),0) ON CONFLICT(account,operation_id) DO NOTHING RETURNING revision',[account,op.id,entry.entryId,op.baseRevision,payload,op.baseRevision,account,entry.entryId]);
  if(!rows.length)fail(409,'Entry changed on another device. Review before saving; draft retained.');
  return json({epoch:serviceEpoch,record:{id:op.id,revision:rows[0].revision,entry}});
 }
 if(path==='/api/v2/changes'&&request.method==='GET'){
  const raw=new URL(request.url).searchParams.get('cursor')||'0';if(!/^\d+$/.test(raw)||!Number.isSafeInteger(Number(raw)))fail(400,'Invalid cursor.');
  const rows=await query('SELECT revision,operation_id,payload FROM c182_entry_changes WHERE account=? AND revision>? ORDER BY revision LIMIT 101',[account,Number(raw)]),batch=rows.slice(0,100);
  return json({epoch:serviceEpoch,cursor:batch.at(-1)?.revision??Number(raw),hasMore:rows.length>100,changes:batch.map(row=>({id:row.operation_id,revision:row.revision,entry:JSON.parse(row.payload)}))});
 }
 fail(404,'Unknown entry endpoint.');
}
