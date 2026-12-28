// Assemble a separate, credential-free hosted trial. This script never deploys.
import {execFileSync} from 'node:child_process';
import {mkdirSync,copyFileSync,writeFileSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const client=new URL(process.env.TRIAL_CLIENT_URL||'https://shrg182.github.io/calendar182/trial/');
const backend=new URL(process.env.TRIAL_BACKEND_URL||'https://calendar182-trial.onrender.com');
const database=process.env.TRIAL_DATABASE||'calendar182_remote_trial.sqlite';
for(const url of [client,backend])if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw Error('Use public HTTPS origins without credentials or query strings.');
if(backend.pathname!=='/'||backend.hostname==='calendar182-sync.ruixing-shi3.workers.dev'||client.pathname==='/calendar182/cloud/'||database==='calendar182_cloud_test.sqlite'||!/^calendar182_[a-z0-9_]+\.sqlite$/.test(database))throw Error('Use isolated trial destinations, not the existing cloud calendar.');
const output=resolve('private-transfer/hosted-trial-package');mkdirSync(output,{recursive:true});
execFileSync('npm',['run','build','--','--mode','hosted-trial',`--base=${client.pathname}`,'--outDir',resolve(output,'site'),'--emptyOutDir'],{stdio:'inherit',env:{...process.env,VITE_SQLITE_CLOUD:'1',VITE_COMPUTER_SYNC:'0',VITE_SQLITE_CLOUD_API:backend.origin,VITE_ENTRY_TRIAL:'1'}});
execFileSync('npm',['run','build:cloud-worker'],{stdio:'inherit'});
copyFileSync('prototype/sqlitecloud/.wrangler/worker.js',resolve(output,'worker.mjs'));
copyFileSync('prototype/sqlitecloud/node-server.mjs',resolve(output,'node-server.mjs'));
copyFileSync('prototype/sqlitecloud/render.trial.yaml',resolve(output,'render-source-repository.yaml'));
copyFileSync('prototype/sqlitecloud/schema.sql',resolve(output,'new-empty-database.sql'));
copyFileSync('prototype/sqlitecloud/password-runtime-probe.mjs',resolve(output,'password-runtime-probe.mjs'));
writeFileSync(resolve(output,'wrangler.toml'),`name = "calendar182-trial"\nmain = "worker.mjs"\ncompatibility_date = "2026-06-16"\nworkers_dev = true\n[vars]\nCLIENT_URL = ${JSON.stringify(client.href)}\nBACKEND_URL = ${JSON.stringify(backend.origin)}\nGITHUB_CLIENT_ID = "REPLACE-WITH-NEW-TRIAL-OAUTH-CLIENT"\nALLOWED_GITHUB_IDS = "30032890"\nPASSWORD_ADMIN_GITHUB_IDS = "30032890"\nPASSWORD_LOGIN_ENABLED = "false"\nENTRY_V2_ENABLED = "true"\nSQLITE_CLOUD_GATEWAY = "https://cpoixs1gok.g4.gateway.sqlite.cloud"\nSQLITE_CLOUD_DATABASE = ${JSON.stringify(database)}\n[observability.logs]\nenabled = true\ninvocation_logs = false\n`);
copyFileSync('docs/HOSTED_TRIAL_SETUP.md',resolve(output,'SETUP.md'));
writeFileSync(resolve(output,'readiness.json'),JSON.stringify({status:'prepared-not-deployed',runtime:'node24',cloudflarePasswordProbe:'failed-hosted-check',client:client.href,backend:backend.origin,database,passwordLoginEnabled:false,requires:['hosted-node-registration-login-check','separate-empty-database-and-scoped-key','trial-github-owner-oauth','authenticated-deployment-access','physical-two-device-acceptance'],includesLocalAccounts:false,includesLocalData:false},null,2));
// No local test shortcut/server or credentials are copied into this package.
if(readFileSync(resolve(output,'worker.mjs'),'utf8').includes("url.pathname==='/local-test-owner'"))throw Error('Local owner shortcut in hosted Worker.');
console.log(`Prepared ${output}; NOT deployed. Password login stays off until the hosted runtime gate passes.`);
