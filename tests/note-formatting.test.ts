import {test} from 'node:test'
import assert from 'node:assert/strict'
import {formatNote,insertNoteLink} from '../src/noteFormatting.ts'
test('inline formatting preserves surrounding text and selection, and toggles nested emphasis',()=>{
 const bold=formatNote('Hello world',6,11,'bold');assert.deepEqual(bold,{value:'Hello **world**',start:8,end:13})
 const italic=formatNote(bold.value,bold.start,bold.end,'italic');assert.equal(italic.value,'Hello ***world***')
 const plainBold=formatNote(italic.value,italic.start,italic.end,'italic');assert.equal(plainBold.value,bold.value)
 assert.equal(formatNote(bold.value,bold.start,bold.end,'bold').value,'Hello world')
 assert.equal(formatNote('',0,0,'bold').value,'**bold text**')
})
test('headings and lists use complete selected lines without affecting the following line',()=>{
 assert.equal(formatNote('first\nsecond\nthird',0,12,'bullets').value,'- first\n- second\nthird')
 assert.equal(formatNote('first\nsecond',0,12,'numbered').value,'1. first\n2. second')
 assert.equal(formatNote('- first\n- second',0,16,'numbered').value,'1. first\n2. second')
 assert.equal(formatNote('text',0,0,'heading').value,'## text')
 assert.equal(formatNote('## text',0,7,'heading').value,'text')
})
test('links preserve labels, encode parentheses and reject executable or relative addresses',()=>{
 assert.equal(insertNoteLink('Visit site',6,10,'https://example.com/a(b)').value,'Visit [site](https://example.com/a%28b%29)')
 assert.match(insertNoteLink('',0,0,'mailto:test@example.com').value,/mailto:test@example.com/)
 assert.match(insertNoteLink('a[b]',0,4,'https://example.com').value,/a\\\[b\\\]/)
 for(const url of ['javascript:alert(1)','data:text/html,test','/relative','invalid'])assert.throws(()=>insertNoteLink('',0,0,url))
})
