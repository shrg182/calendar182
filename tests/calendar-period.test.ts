import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chooseYearMonth} from '../src/calendarNavigation.ts'
import {dateKey} from '../src/calendar.ts'
test('direct period navigation clamps the day and rejects unsupported inputs',()=>{
 assert.equal(dateKey(chooseYearMonth(new Date(2026,0,31,12),2026,1)),'2026-02-28')
 assert.equal(dateKey(chooseYearMonth(new Date(2024,1,29,12),2025,1)),'2025-02-28')
 assert.equal(dateKey(chooseYearMonth(new Date(2026,0,31,12),2048,1)),'2048-02-29')
 for(const year of [1900,2101,NaN,2026.5])assert.throws(()=>chooseYearMonth(new Date(),year,0))
})
