// Screenshot-supplied fictional fixtures. Does not read or change user accounts.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {emptySettings,validateSettings} from '../src/shensha.ts';
import {initializeShensha} from '../src/fourPillarShensha.ts';
import {createShenshaBackup,parseShenshaBackup} from '../src/shenshaBackup.ts';
const fixtures=JSON.parse(readFileSync(new URL('./fixtures/demo-pillars.json',import.meta.url),'utf8'));
const folder=resolve('private-transfer/demo-chart-settings');mkdirSync(folder,{recursive:true});
const rows=[];
for(const fixture of fixtures){
 const {demo,xun,...birth}=fixture,initial=emptySettings();initial.birth=birth;initial.xun=xun;
 const settings=initializeShensha(validateSettings(initial)),backup=createShenshaBackup(settings);
 assert.deepEqual(parseShenshaBackup(JSON.stringify(backup)).settings,settings);
 const name=`demo-${demo}-chart-settings.json`;writeFileSync(resolve(folder,name),JSON.stringify(backup,null,2)+'\n');
 rows.push(`| Demo ${demo} | ${birth.year} | ${birth.month} | ${birth.day} | ${birth.hour||'未知（空白）'} | ${xun} | ${name} |`);
}
writeFileSync(resolve(folder,'README.md'),`# Demo chart settings\n\n12 independent import files generated from the supplied screenshot. Selections use the current Calendar182 initialization rules; these are not exports of any original demo account's manually fine-tuned settings. No notes, usernames, passwords or sessions are included. Calculation time zone follows the receiving device. Custom items are empty.\n\n旬 values are preserved exactly as supplied, independently of the day pillar; review them before testing. Unknown hours in Demo01–04 remain blank.\n\n| Example | 年 | 月 | 日 | 时 | 旬 | File |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n\n## Import\n\n1. Sign into the intended test account. Export its current Chart settings first if needed.\n2. Open Profile → Backups & data → Import Chart settings.\n3. Choose the matching demo JSON file, then review step2 (pillars, zone, targets and 命/运).\n4. Choose Replace Chart settings in step3. Unsaved settings must be saved or loaded first. This replaces all chart settings for that account; notes are unaffected.\n5. Open Profile → Chart settings and verify the Four-pillar check values and indicators.\n6. Use a different demo file in each test account, or import the same file in multiple accounts to compare behavior.\n\nTo capture manually tuned values instead: open the original demo account, save its settings, choose Export Chart settings, and rename that downloaded file for the demo.\n`);
console.log(`Generated and import-validated ${fixtures.length} demo files in ${folder}.`);
