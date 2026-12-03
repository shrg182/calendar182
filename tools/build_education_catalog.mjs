import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
const base=new URL('../education/',import.meta.url);
const reader='https://shrg182.github.io/reader-notes/';
const source='https://github.com/shrg182/calendar182/blob/main/';
const paths=(await readdir(base,{recursive:true})).filter(p=>p.endsWith('.md')).sort((a,b)=>a==='README.md'?-1:b==='README.md'?1:a.localeCompare(b));
const uuid=value=>{const x=createHash('sha256').update(value).digest('hex');return `${x.slice(0,8)}-${x.slice(8,12)}-4${x.slice(13,16)}-a${x.slice(17,20)}-${x.slice(20,32)}`;};
const lessons=[];
for(const slug of paths){
 const markdown=await readFile(new URL(slug,base),'utf8');
 const revision=createHash('sha256').update(markdown).digest('hex');
 const sourceId='calendar182:'+slug;
 const bodyHTML=renderToStaticMarkup(h(Markdown,{skipHtml:true,remarkPlugins:[remarkGfm],components:{
  a:({href,children})=>{
   const url=new URL(href||'',`https://source.invalid/education/${slug}`);
   let target=href;
   if(url.origin==='https://source.invalid'){
    const next=url.pathname.slice('/education/'.length);
    target=paths.includes(next)?reader+'#'+new URLSearchParams({learn:'calendar182',lesson:next}):source+url.pathname.slice(1)+url.hash;
   }
   return h('a',{href:target,rel:'noopener noreferrer'},children);
  },
  img:({alt})=>h('span',null,alt||'Illustration'),
 }},markdown.replace(/^# [^\n]+\n/,'')));
 lessons.push({slug,sourceId,editionId:uuid(sourceId+':'+revision),revision,title:markdown.match(/^#\s+(.+)$/m)?.[1]||slug,sourceUrl:source+'education/'+slug,bodyHTML});
}
const output=new URL('../dist/education-reader/',import.meta.url);await mkdir(output,{recursive:true});
await writeFile(new URL('catalog.json',output),JSON.stringify({format:'calendar182-education-v1',version:1,title:'Calendar182 · Tutorials & Education',lessons}));
console.log(`Built ${lessons.length} Reader Notes lessons from education/ (public source only).`);
