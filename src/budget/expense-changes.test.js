import test from 'node:test'
import assert from 'node:assert/strict'
import {periodBudget,periodLiving,validExpenseChanges,expenseChangeAmount,loadExpenseChanges} from './expense-changes.js'
import {forecast} from './engine.js'
const budget=[{name:'Rent',amount:120000},{name:'Groceries',amount:30000}]
const rent={id:'a',category:'Rent',date:'2027-02-01',amount:140000,confirmed:true}
const back={id:'b',category:'Rent',date:'2027-04-01',amount:120000,confirmed:true}
const asOf='2027-01-31'
test('replacement not addition and future periods',()=>{assert.equal(periodLiving(budget,[],asOf),150000);assert.equal(periodLiving(budget,[rent],asOf),170000);assert.equal(periodLiving(budget,[rent,back],asOf,3),150000);assert.equal(budget[0].amount,120000);assert.equal(periodLiving(budget,[{...rent,confirmed:false}],asOf),150000)})
test('partial period, multiple changes, past and zero rates',()=>{assert.equal(periodLiving(budget,[{...rent,date:'2027-02-15'}],asOf),160000);assert.equal(periodLiving(budget,[{...rent,date:'2027-01-01'}],asOf),170000);assert.equal(periodLiving(budget,[{...rent,amount:0}],asOf),30000);assert.equal(periodLiving(budget,[{...rent,date:'2027-02-15'},{...back,date:'2027-02-22',amount:0}],asOf),125000)})
test('validation',()=>{assert.equal(validExpenseChanges([rent,back],budget),true);assert.equal(validExpenseChanges([rent,{...back,date:rent.date}],budget),false);assert.equal(validExpenseChanges([{...rent,category:'Debt payments'}],budget),false);assert.equal(validExpenseChanges([{...rent,date:'2027-02-30'}],budget),false);assert.equal(validExpenseChanges([{...rent,amount:-1}],budget),false);assert.equal(expenseChangeAmount('0'),0);assert.equal(expenseChangeAmount(''),null);assert.equal(expenseChangeAmount('.'),null);assert.equal(expenseChangeAmount('1400.50'),140050);assert.equal(loadExpenseChanges({}).length,0)})
test('forecast changes and next-period totals',()=>{assert.equal(periodBudget(budget,[rent],asOf)[0].amount,140000);assert.equal(forecast(200000,m=>180000-periodLiving(budget,[rent,back],asOf,m),3).at(-1).balance,250000)})
