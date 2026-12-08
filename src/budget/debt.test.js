import test from 'node:test'
import assert from 'node:assert/strict'
import {newDebt,loadDebts,validDebts,balanceOf,debtSummary} from './debt.js'
import {forecast} from './engine.js'
const accounts=[{id:1,kind:'cash',balance:275000},{id:3,kind:'debt',balance:500000,name:'Card 1'},{id:4,kind:'debt',balance:320000,name:'Card 2'}]
const date='2026-12-07'
const cards=loadDebts({},accounts)
const entered=[{...cards[0],minimum:'150',planned:'100'},{...cards[1],minimum:'100',planned:'125'}]
const loan={...newDebt('loan'),name:'School',balance:'18000',apr:'5.5',minimum:'200',planned:'250',status:'deferred',start:'2027-03-01',accrual:'yes'}
test('legacy preserved and balances never duplicated',()=>{const d=debtSummary(cards,accounts,'300',date);assert.equal(d.balance,820000);assert.equal(d.payment,30000);assert.equal(d.unallocated,30000);assert.equal(balanceOf(cards[0],accounts),500000)})
test('linked payment allocation and minimum floor',()=>{const d=debtSummary(entered,accounts,'300',date);assert.equal(d.minimum,25000);assert.equal(d.planned,27500);assert.equal(d.unallocated,2500);assert.equal(d.payment,30000);assert.equal(debtSummary(entered,accounts,'0',date).payment,27500);assert.equal(debtSummary(entered,accounts,'200',date).payment,27500)})
test('new loan and repayment start affect future cash',()=>{const ds=[...entered,loan];const d=debtSummary(ds,accounts,'300',date);assert.equal(d.balance,2620000);assert.equal(d.studentBalance,1800000);assert.equal(d.payment,30000);assert.equal(debtSummary(ds,accounts,'300',date,3).payment,55000);assert.equal(debtSummary([...entered,{...loan,start:''}],accounts,'300',date,12).payment,30000);const r=forecast(0,m=>100000-debtSummary(ds,accounts,'300',date,m).payment,3);assert.equal(r[3].balance,185000)})
test('weekly linked balance updates, no duplicate account records',()=>{assert.equal(debtSummary(entered,accounts.map(a=>a.id===3?{...a,balance:400000}:a),'0',date).balance,720000);assert.equal(validDebts([...entered,loan],accounts),true);assert.equal(validDebts([...entered,{...loan,accountId:3,type:'card'}],accounts),false);assert.equal(validDebts([entered[0]],accounts),false);assert.equal(validDebts([...entered,{...loan,apr:'101'}],accounts),false);assert.equal(validDebts([...entered,{...loan,start:'2027-02-30'}],accounts),false)})
