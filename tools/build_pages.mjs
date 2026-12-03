// Publish local and cloud calendars side by side; no credentials enter either build.
import {execFileSync} from 'node:child_process';
const env={...process.env,VITE_COMPUTER_SYNC:'0',VITE_SQLITE_CLOUD:'0'};
execFileSync('npm',['run','build'],{stdio:'inherit',env});
execFileSync('npx',['vite','build','--base=/calendar182/cloud/','--outDir=dist/cloud'],{stdio:'inherit',env:{...env,VITE_SQLITE_CLOUD:'1',VITE_SQLITE_CLOUD_API:'https://calendar182-sync.ruixing-shi3.workers.dev'}});

execFileSync('node',['tools/build_education_catalog.mjs'],{stdio:'inherit'});
