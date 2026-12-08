import test from 'node:test'
import assert from 'node:assert/strict'
import {newIncomeSource,sourceMonthly,periodIncome,countPaydays,addMonths,loadIncomeSources,scheduleReady} from './income.js'
import {forecast} from './engine.js'
const fixed={...newIncomeSource('f','fixed'),amount:'250',frequency:'weekly',payday:'2026-12-04'}
const salary={...newIncomeSource('s','salary'),amount:'52000',frequency:'biweekly',deductions:'0',payday:'2026-12-04'}
test('weekly $250 average vs conservative',()=>{assert.equal(sourceMonthly(fixed),108333);assert.equal(sourceMonthly(fixed,undefined,'conservative'),100000);assert.equal(sourceMonthly(salary,undefined,'conservative'),400000)})
test('calendar dates, boundary and missing schedule',()=>{assert.equal(countPaydays(fixed,'2026-12-01','2027-01-01'),5);assert.equal(periodIncome([fixed],{},'calendar','2026-12-01'),125000);assert.equal(periodIncome([fixed],{},'calendar','2026-12-01',2),100000);assert.equal(periodIncome([{...fixed,payday:''}],{},'calendar','2026-12-01'),108333);assert.equal(countPaydays(fixed,'2026-12-04','2026-12-11'),1)})
test('monthly and twice monthly dates',()=>{const m={...fixed,frequency:'monthly',payday:'2027-01-31'};assert.equal(countPaydays(m,'2027-01-31','2027-02-28'),1);assert.equal(addMonths('2027-01-31',2),'2027-03-31');const s={...fixed,frequency:'semimonthly',payday:'2027-01-15',semimonthlyPattern:'15-end'};assert.equal(countPaydays(s,'2027-02-01','2027-03-01'),2);assert.equal(scheduleReady({...s,payday:'2027-01-16'}),false)})
test('quarterly and annual are excluded from conservative monthly baseline',()=>{assert.equal(sourceMonthly({...fixed,frequency:'quarterly'},undefined,'conservative'),0);assert.equal(sourceMonthly({...fixed,frequency:'annual'},undefined,'conservative'),0)})
test('varying period income flows into cash projection',()=>{const rows=forecast(0,m=>periodIncome([fixed],{},'calendar','2026-12-01',m)-100000,2,[]);assert.equal(rows[1].balance,25000);assert.equal(rows[2].balance,25000)})
test('legacy hourly migration keeps annualized average',()=>{const s=loadIncomeSources({incomeSources:[{...newIncomeSource('x'),frequency:'monthly',payday:undefined,amount:'25',hours:'20',deductions:'15'}]})[0];assert.equal(s.frequency,'weekly');assert.equal(sourceMonthly(s),184167)})
