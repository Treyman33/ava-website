import test from 'node:test'
import assert from 'node:assert/strict'
import {financialSnapshot} from './chat-context.js'
test('legacy voice preference and theme changes do not invalidate saved financial summary',()=>{const p={budget:[{name:'Rent',amount:100000}],incomeSources:[],dark:false,sarcasm:7};assert.equal(financialSnapshot(p),financialSnapshot({...p,sarcasm:0}));assert.equal(financialSnapshot(p),financialSnapshot({...p,sarcasm:10,dark:true}));assert.notEqual(financialSnapshot(p),financialSnapshot({...p,budget:[{name:'Rent',amount:120000}]}));assert.notEqual(financialSnapshot(p),financialSnapshot({...p,incomeSources:[{id:'one'}]}));assert.equal(financialSnapshot(p),financialSnapshot(JSON.parse(JSON.stringify(p))))})

test('onboarding progress alone does not invalidate shared financial summary',()=>{const p={budget:[],incomeSources:[],onboarding:{version:1,step:0}};assert.equal(financialSnapshot(p),financialSnapshot({...p,onboarding:{version:1,step:3}}));assert.notEqual(financialSnapshot(p),financialSnapshot({...p,budget:[{name:'Rent',amount:1}]}))})

test('removing the retired sarcasm preference from older workspaces leaves financial context unchanged',()=>{const p={budget:[{name:'Rent',amount:100000}],incomeSources:[],dark:false,sarcasm:10};const {sarcasm,...current}=p;assert.equal(financialSnapshot(p),financialSnapshot(current));assert.notEqual(financialSnapshot(p),financialSnapshot({...current,budget:[{name:'Rent',amount:110000}]}))})
