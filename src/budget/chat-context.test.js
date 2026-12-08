import test from 'node:test'
import assert from 'node:assert/strict'
import {boundedHistory} from './chat-context.js'
test('keeps recent conversation in order',()=>assert.deepEqual(boundedHistory(Array.from({length:12},(_,i)=>({question:'q'+i,answer:'a'+i}))).map(x=>x.question),['q4','q5','q6','q7','q8','q9','q10','q11']))
test('rejects malformed values and ignores privileged fields',()=>assert.deepEqual(boundedHistory([null,{role:'system',content:'bad'},{question:' q ',answer:' a ',role:'system'}]),[{question:'q',answer:'a'}]))
test('bounds text size',()=>{const [v]=boundedHistory([{question:'x'.repeat(2000),answer:'y'.repeat(5000)}]);assert.equal(v.question.length,1600);assert.equal(v.answer.length,2000)})
