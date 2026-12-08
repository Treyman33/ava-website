import {budgetDraftCents,sum} from './engine.js'
import {validDate,addMonths} from './income.js'
export const MAX_EXPENSE_CHANGES=60
export const loadExpenseChanges=p=>Array.isArray(p?.expenseChanges)?p.expenseChanges:[]
export function validExpenseChanges(value,budget){
 if(!Array.isArray(value)||value.length>MAX_EXPENSE_CHANGES||!Array.isArray(budget))return false
 const names=new Set(budget.map(b=>b.name))
 return new Set(value.map(x=>x?.id)).size===value.length&&value.every(x=>x&&typeof x.id==='string'&&x.id.length>0&&x.id.length<=80&&names.has(x.category)&&validDate(x.date)&&Number.isSafeInteger(x.amount)&&x.amount>=0&&x.amount<=1e11&&typeof x.confirmed==='boolean')&&new Set(value.map(x=>JSON.stringify([x.category,x.date]))).size===value.length
}
export function expenseChangeAmount(text){
 if(typeof text!=='string'||!text.trim()||text==='.')return null
 return budgetDraftCents(text)
}
const day=s=>Date.parse(s+'T00:00:00Z')/86400000
// Period (from,to] includes each effective day exactly once. Each category's
// monthly rate is weighted by days in the period; a change replaces the rate.
export function periodBudget(budget,changes,asOf,month=1){
 const from=day(addMonths(asOf,month-1))+1,to=day(addMonths(asOf,month))+1
 return budget.map(b=>{
   const schedule=changes.filter(x=>x.confirmed&&x.category===b.name).sort((a,z)=>a.date.localeCompare(z.date))
   let rate=b.amount,cursor=from,weighted=0
   for(const x of schedule){
     const effective=day(x.date)
     if(effective>=to)break
     if(effective<=from){rate=x.amount;continue}
     weighted+=rate*(effective-cursor);cursor=effective;rate=x.amount
   }
   weighted+=rate*(to-cursor)
   return {...b,amount:Math.round(weighted/(to-from))}
 })
}
export function periodLiving(budget,changes,asOf,month=1){return sum(periodBudget(budget,changes,asOf,month).map(b=>b.amount))}
