import {budgetDraftCents,sum} from './engine.js'
import {validDate,addMonths,decimal} from './income.js'
export const MAX_DEBTS=40
export const DEBT_TYPES={card:'Credit card',student:'Student loan',auto:'Car loan',personal:'Personal loan',other:'Other debt'}
export const LOAN_TYPES={unknown:'Not sure',subsidized:'Subsidized',unsubsidized:'Unsubsidized',private:'Private',other:'Other'}
export const amount=v=>budgetDraftCents(v)??0
export const newDebt=(id,accountId=null,name='')=>({id,accountId,name,type:accountId===null?'student':'card',balance:'',apr:'',minimum:'',planned:'',limit:'',status:'repayment',start:'',dueDay:'',loanType:'unknown',accrual:'unknown'})
export function loadDebts(p,accounts){
 if(Array.isArray(p?.debts))return p.debts
 return accounts.filter(a=>a.kind==='debt').map(a=>newDebt('card-'+a.id,a.id,a.name))
}
export function validDebts(value,accounts){
 if(!Array.isArray(value)||value.length>MAX_DEBTS||!Array.isArray(accounts))return false
 const ids=accounts.filter(a=>a.kind==='debt').map(a=>a.id)
 if(new Set(value.map(d=>d?.id)).size!==value.length)return false
 if(ids.some(id=>value.filter(d=>d?.accountId===id).length!==1))return false
 return value.every(d=>d&&typeof d.id==='string'&&d.id.length>0&&d.id.length<=80&&typeof d.name==='string'&&d.name.length<=80&&Object.hasOwn(DEBT_TYPES,d.type)&&(d.accountId===null||(ids.includes(d.accountId)&&d.type==='card'))&&['balance','minimum','planned','limit'].every(k=>typeof d[k]==='string'&&decimal(d[k])!==null)&&typeof d.apr==='string'&&decimal(d.apr,100)!==null&&['repayment','deferred'].includes(d.status)&&(d.start===''||validDate(d.start))&&(d.dueDay===''||(/^(?:[1-9]|[12][0-9]|3[01])$/.test(d.dueDay)&&typeof d.dueDay==='string'))&&Object.hasOwn(LOAN_TYPES,d.loanType)&&['unknown','yes','no'].includes(d.accrual))
}
export function balanceOf(d,accounts){
 return d.accountId===null?amount(d.balance):Math.max(0,accounts.find(a=>a.id===d.accountId)?.balance??0)
}
export function paymentsOf(d,accounts,end){
 if(!balanceOf(d,accounts))return {minimum:0,planned:0}
 if(d.start&&d.start>end)return {minimum:0,planned:0}
 if(d.status==='deferred'&&!d.start)return {minimum:0,planned:0}
 const minimum=amount(d.minimum)
 return {minimum,planned:Math.max(minimum,amount(d.planned))}
}
export function debtSummary(debts,accounts,legacy,asOf,month=1){
 const end=addMonths(asOf,month)
 const entries=debts.map(d=>({debt:d,balance:balanceOf(d,accounts),...paymentsOf(d,accounts,end)}))
 const cardAssigned=sum(entries.filter(x=>x.debt.accountId!==null).map(x=>x.planned))
 const unallocated=Math.max(0,amount(legacy)-cardAssigned)
 const planned=sum(entries.map(x=>x.planned))
 return {balance:sum(entries.map(x=>x.balance)),cardBalance:sum(entries.filter(x=>x.debt.type==='card').map(x=>x.balance)),studentBalance:sum(entries.filter(x=>x.debt.type==='student').map(x=>x.balance)),minimum:sum(entries.map(x=>x.minimum)),planned,unallocated,payment:planned+unallocated,entries}
}

// Display-only preference: switching views does not change any financial terms.
export const debtMode=value=>value==='advanced'?'advanced':'simplified'
// Rate illustration, not an accrual schedule. Unknown APR is distinct from 0%.
export function monthlyInterestEstimate(d,accounts){
 if(typeof d.apr!=='string'||d.apr.trim()===''||d.apr==='.'||decimal(d.apr,100)===null)return null
 return Math.round(balanceOf(d,accounts)*Number(d.apr)/1200)
}
