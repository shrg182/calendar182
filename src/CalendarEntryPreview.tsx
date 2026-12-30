export interface CalendarEntrySummary {title:string;body:string}
export function CalendarEntryPreview({entry}:{entry:CalendarEntrySummary}){
 const lines=entry.body.split(/\r?\n/).map(line=>line.trim()).filter(Boolean)
 const heading=entry.title.trim()||lines[0]||'Untitled note'
 const excerpt=entry.title.trim()?lines.join(' '):lines.slice(1).join(' ')
 return <span className="calendar-entry-summary" data-has-title={Boolean(entry.title.trim())} title={[heading,excerpt].filter(Boolean).join('\n')}><span className="calendar-entry-heading">{heading}</span>{excerpt&&<span className="calendar-entry-excerpt">{excerpt}</span>}</span>
}
