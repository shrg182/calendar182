/** Titles use a standard first-line Markdown heading, kept in the plain-text note.
 * No separate metadata can be lost by older sync services or backup readers.
 */
export const NOTE_TITLE_LIMIT=120
export function splitNoteTitle(text:string):{title:string;body:string}{
 const heading=/^# ([^\r\n]{1,120})(?:\r?\n|$)(?:\r?\n)?/.exec(text)
 return heading?{title:heading[1],body:text.slice(heading[0].length)}:{title:'',body:text}
}
export function composeNoteTitle(title:string,body:string){
 if(title.length>NOTE_TITLE_LIMIT||/[\r\n]/.test(title))throw Error('Use a single-line title of up to 120 characters.')
 const value=title.trim()?`# ${title}\n\n${body}`:body
 if(value.length>20000)throw Error('The title and note together must be at most 20,000 characters.')
 return value
}
