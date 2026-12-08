import test from 'node:test'
import assert from 'node:assert/strict'
import {financialSnapshot} from './chat-context.js'
test('voice and theme changes do not invalidate saved financial summary',()=>{const p={budget:[{name:'Rent',amount:100000}],incomeSources:[],dark:false,sarcasm:7};assert.equal(financialSnapshot(p),financialSnapshot({...p,sarcasm:0}));assert.equal(financialSnapshot(p),financialSnapshot({...p,sarcasm:10,dark:true}));assert.notEqual(financialSnapshot(p),financialSnapshot({...p,budget:[{name:'Rent',amount:120000}]}));assert.notEqual(financialSnapshot(p),financialSnapshot({...p,incomeSources:[{id:'one'}]}));assert.equal(financialSnapshot(p),financialSnapshot(JSON.parse(JSON.stringify(p))))})
