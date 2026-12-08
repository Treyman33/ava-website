import test from 'node:test'
import assert from 'node:assert/strict'
import {cleanChatTitle,defaultChatTitle} from './chat-context.js'
test('conversation title defaults and validation',()=>{assert.equal(defaultChatTitle([{question:'  Can I afford tuition?  '}]),'Can I afford tuition?');assert.equal(defaultChatTitle([]),'Saved conversation');assert.equal(cleanChatTitle('  Spring\n semester   budget  '),'Spring semester budget');assert.equal(cleanChatTitle('   '),'');assert.equal(cleanChatTitle(null),'');assert.equal(cleanChatTitle('x'.repeat(100)).length,80);assert.equal(Array.from(cleanChatTitle('🐱'.repeat(90))).length,80)})
