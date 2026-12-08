// Integer cents throughout. This first-pass model uses full-month averages,
// not a bill-date schedule. Do not use it to assert an upcoming bill is covered.
export const cents = value => {
  if (String(value).trim() === '' || !Number.isFinite(Number(value))) throw new Error('Enter a valid amount.')
  const n = Math.round(Number(value) * 100)
  if (!Number.isSafeInteger(n) || Math.abs(n) > 100000000000) throw new Error('Amount outside supported range.')
  return n
}
export const dollars = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100)
export const monthlyNet = (wage,hours,deductions) => Math.round(wage * hours * 52 / 12 * (1-deductions/100))
export const sum = values => values.reduce((a,b)=>a+b,0)
export const totals = (accounts, budget, income, debtPayment) => {
 const cash=sum(accounts.filter(a=>a.kind==='cash').map(a=>a.balance))
 const debt=sum(accounts.filter(a=>a.kind==='debt').map(a=>a.balance))
 const expenses=sum(budget.map(b=>b.amount))+debtPayment
 return {cash,debt,expenses,income,surplus:income-expenses,net:cash-debt}
}
export function forecast(cash,surplus,months,events=[],reserve=0) {
 let balance=cash
 const rows=[{month:0,balance,gap:Math.max(0,reserve-balance)}]
 for(let month=1;month<=months;month++){
  balance+=(typeof surplus==='function'?surplus(month):surplus)-sum(events.filter(e=>e.month===month&&e.confirmed).map(e=>e.cost+e.lost))
  rows.push({month,balance,gap:Math.max(0,reserve-balance)})
 }
 return rows
}

// Preserve editable text separately from integer-cent calculations.
// Blank and a lone decimal point represent a temporary zero while editing.
export function budgetDraftCents(value) {
 if(typeof value!=='string'||!/^\d*(?:\.\d{0,2})?$/.test(value))return null
 if(value===''||value==='.')return 0
 const amount=Math.round(Number(value)*100)
 return Number.isSafeInteger(amount)&&amount>=0&&amount<=100000000000?amount:null
}
