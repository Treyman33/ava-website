import test from 'node:test'
import assert from 'node:assert/strict'
import { cents, monthlyNet, totals, forecast } from './engine.js'
test('money validation',()=>{assert.equal(cents('12.34'),1234);assert.throws(()=>cents(''));assert.throws(()=>cents('NaN'))})
test('monthly net',()=>assert.equal(monthlyNet(2400,25,20),208000))
test('cash excludes credit and debt is not double counted',()=>{
 assert.deepEqual(totals([{kind:'cash',balance:100000},{kind:'debt',balance:50000}],[{amount:20000}],60000,10000),
 {cash:100000,debt:50000,expenses:30000,income:60000,surplus:30000,net:50000})
})
test('confirmed events only, lost income, reserve',()=>{
 const rows=forecast(100000,10000,3,[{month:2,cost:40000,lost:5000,confirmed:true},{month:1,cost:90000,lost:0,confirmed:false}],90000)
 assert.deepEqual(rows.map(r=>r.balance),[100000,110000,75000,85000]);assert.equal(rows[2].gap,15000)
})
