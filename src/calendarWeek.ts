import {shiftView} from './calendarNavigation'
const lastStart=new Date(2100,11,25,12)
const range=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric'})
export function weekHeading(start:Date,end:Date){return start.getFullYear()===end.getFullYear()?`${range.format(start)} – ${range.format(end)}, ${end.getFullYear()}`:`${range.format(start)}, ${start.getFullYear()} – ${range.format(end)}, ${end.getFullYear()}`}
export function startFor(d:Date){const start=shiftView(d,'day',-d.getDay());return start>lastStart?lastStart:start}
