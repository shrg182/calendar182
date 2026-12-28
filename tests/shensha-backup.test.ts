import {test} from 'node:test'
import assert from 'node:assert/strict'
import {emptySettings} from '../src/shensha.ts'
import {createShenshaBackup,parseShenshaBackup} from '../src/shenshaBackup.ts'
test('Chart indicators backup round-trips every setting including retained birth data',()=>{
 const s=emptySettings();s.zone='Asia/Shanghai';s.birth.year='甲子';s.selections.custom1={enabled:true,targets:['甲','甲子'],origin:'yun',effect:'neutral'};s.selections.tiande={enabled:false,targets:['丙'],origin:'ming'};
 const data=createShenshaBackup(s);assert.deepEqual(parseShenshaBackup(JSON.stringify(data)).settings,s);assert.equal('notes' in data,false);assert.equal('account' in data,false)
})
test('Chart indicators import rejects other backups, invalid settings, future versions and oversized files',()=>{
 const data=createShenshaBackup(emptySettings());
 for(const bad of ['{',JSON.stringify({format:'notes'}),JSON.stringify({...data,version:2}),JSON.stringify({...data,settings:{...data.settings,zone:'Not/AZone'}}),' '.repeat(131073)])assert.throws(()=>parseShenshaBackup(bad))
 data.settings.selections.tianyi={enabled:true,targets:['甲']};assert.throws(()=>parseShenshaBackup(JSON.stringify(data)))
})
test('legacy settings with no birth fields remain importable without losing targets',()=>{
 const data=createShenshaBackup(emptySettings());const {birth,...legacy}=data.settings;assert.deepEqual(parseShenshaBackup(JSON.stringify({...data,settings:legacy})).settings.birth,birth)
})

test('custom names persist through backup and validation without changing legacy settings',async()=>{
 const {emptySettings,validateSettings,shenshaName}=await import('../src/shensha.ts')
 const settings=emptySettings();settings.selections.custom1={enabled:false,targets:['甲子'],name:'  我的贵人  ',origin:'ming'}
 const saved=validateSettings(settings)
 assert.equal(saved.selections.custom1.name,'我的贵人');assert.equal(shenshaName('custom1',saved),'我的贵人')
 const restored=parseShenshaBackup(JSON.stringify(createShenshaBackup(saved))).settings
 assert.deepEqual(restored,saved);assert.equal(restored.selections.custom1.enabled,false)
 assert.equal(shenshaName('custom2',restored),'②')
 settings.selections.custom1.name='';assert.equal(validateSettings(settings).selections.custom1.name,undefined)
 settings.selections.custom1.name='x'.repeat(41);assert.throws(()=>validateSettings(settings))
 settings.selections.custom1.name='bad\nname';assert.throws(()=>validateSettings(settings))
 settings.selections.custom1.name='<b>贵人</b>';assert.equal(shenshaName('custom1',validateSettings(settings)),'<b>贵人</b>')
})

test('Health Calendar backup imports targets and retained pillars without inventing missing metadata',()=>{
 const selections=emptySettings().selections;selections.tiande={enabled:true,targets:['庚']};
 const input={format:'daymark-shensha',version:1,settings:{...selections,_fourPillars:{birth:{year:'庚寅',month:'癸丑',day:'庚申',hour:''},xun:'甲子'}}};
 const parsed=parseShenshaBackup(JSON.stringify(input));assert.equal(parsed.source,'Health Calendar');assert.equal(parsed.exportedAt,null);assert.equal(parsed.settings.zone,'');assert.deepEqual(parsed.settings.selections.tiande,selections.tiande);assert.equal(parsed.settings.birth.day,'庚申');assert.equal(parsed.settings.xun,'甲子');
 assert.throws(()=>parseShenshaBackup(JSON.stringify({...input,version:2})));
 assert.throws(()=>parseShenshaBackup(JSON.stringify({...input,settings:{...input.settings,unknown:{enabled:false,targets:[]}}})));
})
