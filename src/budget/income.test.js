import test from 'node:test'
import assert from 'node:assert/strict'
import {newIncomeSource,sourceMonthly,incomeMonthly,loadIncomeSources,loadScenarioHours,validIncomeSources,decimal} from './income.js'
const hourly={...newIncomeSource('h'),amount:'25',hours:'20',deductions:'15'}
const salary={...newIncomeSource('s','salary'),amount:'36000',deductions:'20'}
const fixed={...newIncomeSource('f','fixed'),amount:'300',frequency:'biweekly'}
test('mixed income and net/gross basis',()=>{assert.equal(sourceMonthly(hourly),184167);assert.equal(sourceMonthly(salary),240000);assert.equal(sourceMonthly(fixed),65000);assert.equal(incomeMonthly([hourly,salary,fixed]),489167);assert.equal(sourceMonthly({...fixed,basis:'gross',deductions:'20'}),52000)})
test('pay frequencies',()=>{for(const [frequency,expected] of Object.entries({weekly:130000,biweekly:65000,semimonthly:60000,monthly:30000,quarterly:10000,annual:2500}))assert.equal(sourceMonthly({...fixed,frequency}),expected)})
test('alternative hours only affect hourly sources',()=>{assert.equal(incomeMonthly([hourly,salary,fixed],{h:'10',s:'0',f:'0'}),397083);assert.equal(incomeMonthly([]),0)})
test('legacy settings are preserved',()=>{const p={wage:'25',hours:'20',tax:'15',scenario:'10'};assert.equal(incomeMonthly(loadIncomeSources(p)),184167);assert.deepEqual(loadScenarioHours(p),{'legacy-hourly':'10'});assert.deepEqual(loadIncomeSources({incomeSources:[]}),[])})
test('validation and editable decimal fields',()=>{assert.equal(decimal(''), '');assert.equal(decimal('25.0'),'25.0');assert.equal(decimal('-1'),null);assert.equal(decimal('169',168),null);assert.equal(validIncomeSources([hourly,salary,fixed]),true);assert.equal(validIncomeSources([hourly,hourly]),false);assert.equal(validIncomeSources([{...hourly,amount:'-2'}]),false)})
