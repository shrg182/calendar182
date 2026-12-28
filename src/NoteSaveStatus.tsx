import {useEffect,useState} from 'react'

export function NoteSaveStatus({status,dirty}:{status:string;dirty:boolean}){
 const [dismissed,setDismissed]=useState('')
 const [previous,setPrevious]=useState(status)
 if(previous!==status){setPrevious(status);setDismissed('')}
 const saved=status==='Saved'||/^\d+ notes? saved on this device\.$/.test(status)
 useEffect(()=>{
  if(!saved)return
  const timer=window.setTimeout(()=>setDismissed(status),3000)
  return ()=>window.clearTimeout(timer)
 },[status,saved])
 const message=saved?(dismissed===status?'':'Saved'):status==='No unsaved note changes.'||status==='Unsaved changes'&&!dirty?'':status
 return <p id="note-save-status" className="notebook-status" role="status">{message}</p>
}
