import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fourPillarMatches,xunNames} from '../src/fourPillarShensha.ts'
import {emptySettings,validateSettings} from '../src/shensha.ts'
const birth=(year='',month='',day='',hour='')=>({year,month,day,hour})
test('user-entered month is authoritative and can match its own stem',()=>{
 const result=fourPillarMatches(birth('','甲未'))
 for(const id of ['tiande','yuede'])assert.ok(result.some(r=>r.id===id&&r.scope==='month'))
 const s=emptySettings();s.birth.month='甲未';s.xun='甲子'
 assert.equal(validateSettings(s).birth.month,'甲未');assert.equal(validateSettings(s).xun,'甲子')
 assert.ok(fourPillarMatches(birth('乙巳','甲子')).some(r=>r.id==='tiande'&&r.target==='巳'))
})
test('branch-origin rules exclude the source but allow another identical branch',()=>{
 for(const [id,day] of [['huagai','甲辰'],['jiangxing','甲午']] as const){
  assert.equal(fourPillarMatches(birth('','',day)).filter(r=>r.id===id).length,0)
  assert.ok(fourPillarMatches(birth('',day,day)).some(r=>r.id===id&&r.source==='day'&&r.scope==='month'))
 }
 assert.ok(fourPillarMatches(birth('甲辰','乙巳')).some(r=>r.id==='tianluodiwang'&&r.scope==='month'))
})
test('Kongwang requires independent user xun and respects all six mappings',()=>{
 const b=birth('甲戌','乙亥','乙丑','丙子')
 assert.equal(fourPillarMatches(b).filter(r=>r.id==='kongwang').length,0)
 assert.deepEqual(fourPillarMatches(b,'甲子').filter(r=>r.id==='kongwang').map(r=>r.target),['戌','亥'])
 for(const [i,targets] of ['戌亥','申酉','午未','辰巳','寅卯','子丑'].entries())assert.deepEqual(fourPillarMatches(birth('甲'+targets[0],'乙'+targets[1]),xunNames[i]).filter(r=>r.id==='kongwang').map(r=>r.target),[...targets])
})
test('stem-origin rules include themselves; fixed twelve days only inspect day',()=>{
 for(const [id,day] of [['tianyi','庚寅'],['wenchang','甲巳'],['lushen','甲寅'],['jinyu','甲辰'],['yangren','乙寅']] as const)assert.ok(fourPillarMatches(birth('','',day)).some(r=>r.id===id&&r.scope==='day'))
 assert.equal(fourPillarMatches(birth('丙子')).some(r=>r.id==='yinyang'),false)
 assert.equal(fourPillarMatches(birth('','','丙子')).some(r=>r.id==='yinyang'),true)
})

test('explicit initialization retains only natal targets and preserves custom settings',async()=>{
 const {initializeShensha}=await import('../src/fourPillarShensha.ts')
 const {emptySettings,validateSettings}=await import('../src/shensha.ts')
 const original=emptySettings();original.birth=birth('癸未','壬戌','丁酉');original.xun='甲戌';original.zone='Asia/Shanghai'
 original.selections.custom1={enabled:true,targets:['甲子'],origin:'yun',effect:'neutral'}
 const next=validateSettings(initializeShensha(original))
 assert.deepEqual(next.selections.tianyi,{enabled:true,targets:['酉'],origin:'ming'})
 assert.deepEqual(next.selections.yangren,{enabled:true,targets:['巳'],origin:'yun'})
 assert.deepEqual(next.selections.tianluodiwang,{enabled:false,targets:[]})
 assert.deepEqual(next.selections.custom1,original.selections.custom1);assert.equal(next.zone,'Asia/Shanghai')
 assert.equal(original.selections.tianyi.enabled,false)
 const missing=emptySettings();missing.birth=birth('甲辰','','');assert.equal(initializeShensha(missing).selections.jinyu.enabled,false)
})
