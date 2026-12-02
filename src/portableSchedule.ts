export type ExportFrequency='monthly'|'quarterly'|'yearly'
export function nextExportBoundary(now:Date,frequency:ExportFrequency,zone:string){
 const format=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'})
 const parts=(date:Date)=>Object.fromEntries(format.formatToParts(date).map(part=>[part.type,Number(part.value)]))
 const local=parts(now),step=frequency==='monthly'?1:frequency==='quarterly'?3:12
 const month=Math.floor((local.month-1)/step)*step+step
 const target=Date.UTC(local.year,month,1)
 let result=target
 for(let i=0;i<4;i++){
  const value=parts(new Date(result))
  result+=target-Date.UTC(value.year,value.month-1,value.day,value.hour,value.minute,value.second)
 }
 return new Date(result).toISOString()
}
