import test from 'node:test'
import assert from 'node:assert/strict'
import {budgetDraftCents} from './engine.js'
test('budget text allows clearing and retyping without losing decimal input',()=>{
 for(const [v,n] of [["1300",130000],["130",13000],["1",100],["",0],["0",0],[".",0],[".5",50],["25.",2500],["25.0",2500],["25.05",2505],["-1",null],["1e3",null],["12.345",null],["1000000001",null]])assert.equal(budgetDraftCents(v),n,v)
})
