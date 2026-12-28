import {test} from 'node:test'
import assert from 'node:assert/strict'
import {calendarEntries} from '../src/calendarEntries.ts'
const legacy={date:'2026-12-24',text:'\nFirst untitled note\nIts contents',deleted:false,createdAt:'2026-12-24T10:00:00Z',updatedAt:'2026-12-24T10:00:00Z',operationId:'old'}
const second={entryId:'entry:'+crypto.randomUUID(),date:legacy.date,title:'',body:'Second untitled note',time:null,deleted:false,createdAt:'2026-12-24T11:00:00Z',updatedAt:'2026-12-24T11:00:00Z',legacyText:''}
test('untitled original daily note remains first when a separate second note is saved',()=>{
 const rows=calendarEntries(legacy.date,[second],legacy);assert.equal(rows.length,2);assert.match(rows[0].body,/First untitled/);assert.equal(rows[1].body,'Second untitled note')
 const converted={...rows[0],body:'Edited first'};assert.equal(calendarEntries(legacy.date,[converted,second],legacy).length,2)
 assert.deepEqual(calendarEntries(legacy.date,[{...converted,deleted:true,title:'',body:''},second],legacy),[second])
})
