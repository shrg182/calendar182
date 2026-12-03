import {useRef,useState} from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

// Bundle the lessons with the app so the offline shell includes them too.
const lessons=import.meta.glob<string>('../education/**/*.md',{query:'?raw',import:'default',eager:true})
const root='https://github.com/shrg182/calendar182/blob/main/'
export function Education(){
 const [path,setPath]=useState('../education/README.md')
 const article=useRef<HTMLElement>(null)
 function open(next:string){setPath(next);requestAnimationFrame(()=>{article.current?.focus();article.current?.scrollIntoView({block:'start'})})}
 return <div className="education">
 <p>Learn how this project works, from your first Git commit to storage, synchronization and account security.</p>
 <p><a className="button-link" href={'https://shrg182.github.io/reader-notes/#'+new URLSearchParams({learn:'calendar182',lesson:path.slice('../education/'.length)}).toString()} target="_blank" rel="noopener noreferrer">Open in reader_notes</a></p><p>Your highlights, underlines and annotations are saved in your personal Reader Notes edition. The published lesson stays unchanged.</p>
 <nav aria-label="Learning resources"><button onClick={()=>open('../education/README.md')}>Learning guide</button><button onClick={()=>open('../education/glossary.md')}>Glossary · 词汇表</button><button onClick={()=>open('../education/practice/README.md')}>Practice</button></nav>
 <article ref={article} tabIndex={-1} aria-label="Tutorial" className="lesson"><Markdown skipHtml remarkPlugins={[remarkGfm]} components={{
  h1:({children})=><h3>{children}</h3>,
  h2:({children})=><h4>{children}</h4>,
  h3:({children})=><h5>{children}</h5>,
  table:({children})=><div className="lesson-table"><table>{children}</table></div>,
  a:({href,children})=>{
   const resolved=new URL(href||'',`https://lessons.invalid/${path.slice(3)}`)
   const local=resolved.origin==='https://lessons.invalid'
   const next='..'+resolved.pathname
   if(local&&lessons[next])return <a href={'#education/'+next.slice('../education/'.length)} onClick={event=>{event.preventDefault();open(next)}}>{children}</a>
   const target=local?root+resolved.pathname.slice(1)+resolved.hash:href
   return <a href={target} target="_blank" rel="noopener noreferrer">{children}</a>
  },
 }}>{lessons[path]}</Markdown></article>
 </div>
}
