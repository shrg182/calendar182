export type NoteFormat='bold'|'italic'|'heading'|'bullets'|'numbered'
export interface NoteEdit {value:string;start:number;end:number}
export function formatNote(value:string,start:number,end:number,kind:NoteFormat):NoteEdit{
 start=Math.max(0,Math.min(start,value.length));end=Math.max(start,Math.min(end,value.length))
 if(kind==='bold'||kind==='italic'){
  const mark=kind==='bold'?'**':'*',selected=value.slice(start,end)
  const prefixStars=/^\*+/.exec(selected)?.[0].length||0,suffixStars=/\*+$/.exec(selected)?.[0].length||0
  const same=(left:number,right:number)=>kind==='bold'?left>=2&&right>=2:left%2===1&&right%2===1
  if(selected.length>=mark.length*2&&same(prefixStars,suffixStars)){
   const text=selected.slice(mark.length,-mark.length)
   return {value:value.slice(0,start)+text+value.slice(end),start,end:start+text.length}
  }
  if(start>=mark.length&&same(/\*+$/.exec(value.slice(0,start))?.[0].length||0,/^\*+/.exec(value.slice(end))?.[0].length||0))return {value:value.slice(0,start-mark.length)+selected+value.slice(end+mark.length),start:start-mark.length,end:end-mark.length}
  const text=selected||(kind==='bold'?'bold text':'italic text')
  return {value:value.slice(0,start)+mark+text+mark+value.slice(end),start:start+mark.length,end:start+mark.length+text.length}
 }
 const first=start===0?0:value.lastIndexOf('\n',start-1)+1
 const stop=end>start&&value[end-1]==='\n'?end-1:end
 const next=value.indexOf('\n',stop),last=next<0?value.length:next
 const lines=value.slice(first,last).split('\n'),pattern=kind==='heading'?/^## /:kind==='bullets'?/^- /:/^\d+\. /
 const remove=lines.every(line=>pattern.test(line))
 const text=lines.map((line,index)=>remove?line.replace(pattern,''):(kind==='heading'?'## ':kind==='bullets'?'- ':`${index+1}. `)+line.replace(/^(?:#{1,6} |[-*+] |\d+\. )/,'')).join('\n')
 return {value:value.slice(0,first)+text+value.slice(last),start:first,end:first+text.length}
}
export function insertNoteLink(value:string,start:number,end:number,address:string):NoteEdit{
 const url=new URL(address.trim())
 if(!['https:','http:','mailto:'].includes(url.protocol))throw Error('Use an https://, http:// or mailto: link.')
 const selected=value.slice(start,end)||'Link text',label=selected.replace(/([\\[\]])/g,'\\$1').replace(/\r?\n/g,' ')
 const href=url.href.replace(/\(/g,'%28').replace(/\)/g,'%29')
 const text=`[${label}](${href})`
 return {value:value.slice(0,start)+text+value.slice(end),start:start+1,end:start+1+label.length}
}
