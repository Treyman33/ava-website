import test from 'node:test'
import assert from 'node:assert/strict'
import {newIncomeSource,sourceMonthly,periodIncome,validIncomeSources} from './income.js'
import {schoolCash,validSchoolEvents,graduationPeriod,schoolEventAmount} from './school.js'
import {forecast} from './engine.js'
const base={...newIncomeSource('job','fixed'),amount:'1000',frequency:'monthly'}
const asOf='2027-01-01'
test('dated income limits and proration',()=>{assert.equal(periodIncome([{...base,activeFrom:'2027-02-02'}],{},'average',asOf),0);assert.equal(periodIncome([{...base,activeThrough:'2027-01-16'}],{},'average',asOf),48387);assert.equal(periodIncome([{...base,activeFrom:'2027-02-02'}],{},'average',asOf,2),100000);assert.equal(periodIncome([{...base,activeFrom:'2027-02-02',activeThrough:'2027-01-01'}],{},'average',asOf),0);assert.equal(validIncomeSources([{...base,activeFrom:'2027-02-02',activeThrough:'2027-01-01'}]),false)})
test('calendar payday inclusivity',()=>{const s={...base,amount:'250',frequency:'weekly',payday:'2027-01-01',activeFrom:'2027-01-08',activeThrough:'2027-01-22'};assert.equal(periodIncome([s],{},'calendar',asOf),75000);assert.equal(periodIncome([s],{},'calendar',asOf,2),0)})
const events=[{id:'t',name:'Tuition',kind:'tuition',date:'2027-01-15',amount:120000,confirmed:true},{id:'g',name:'Grant',kind:'grant',date:'2027-02-01',amount:50000,confirmed:true},{id:'x',name:'Other',kind:'income',date:'2027-02-02',amount:99999,confirmed:false}]
test('school events once, signed and confirmed',()=>{assert.equal(validSchoolEvents(events),true);assert.equal(schoolCash(events,asOf,1),-70000);assert.equal(schoolCash(events,asOf,2),0);assert.equal(schoolCash([{...events[0],date:asOf}],asOf,1),0);assert.equal(validSchoolEvents([...events,events[0]]),false);assert.equal(schoolEventAmount('0'),null);assert.equal(schoolEventAmount('250.50'),25050)})
test('graduation horizon and cash',()=>{assert.equal(graduationPeriod('2027-02-15',asOf),2);assert.equal(graduationPeriod(asOf,asOf),null);assert.equal(graduationPeriod('2032-01-01',asOf),null);assert.equal(forecast(200000,m=>periodIncome([base],{},'average',asOf,m)-80000+schoolCash(events,asOf,m),2).at(-1).balance,170000)})
